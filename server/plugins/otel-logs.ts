import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-proto";
import { SeverityNumber } from "@opentelemetry/api";
import {
	BatchLogRecordProcessor,
	LoggerProvider,
} from "@opentelemetry/sdk-logs";
import { resourceFromAttributes } from "@opentelemetry/resources";

export default () => {
	const endpoint = process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT;
	const protocol = process.env.OTEL_EXPORTER_OTLP_LOGS_PROTOCOL;
	const rawHeaders = process.env.OTEL_EXPORTER_OTLP_LOGS_HEADERS;

	if (endpoint && rawHeaders && protocol === "http/protobuf") {
		const headers = Object.fromEntries(
			rawHeaders.split(",").flatMap((entry) => {
				const separator = entry.indexOf("=");
				return separator < 1
					? []
					: [
							[
								entry.slice(0, separator).trim(),
								entry.slice(separator + 1).trim(),
							],
						];
			}),
		);
		const exporter = new OTLPLogExporter({ url: endpoint, headers });
		const provider = new LoggerProvider({
			resource: resourceFromAttributes({ "service.name": "thenextlvl-docs" }),
			processors: [new BatchLogRecordProcessor({ exporter })],
		});
		const logger = provider.getLogger("process-output");
		const captureStream = (
			stream: NodeJS.WriteStream,
			severityNumber: SeverityNumber,
			severityText: string,
		): (() => void) => {
			let pending = "";
			const originalWrite = stream.write.bind(stream);
			stream.write = ((...args: unknown[]) => {
				const chunk = args[0];
				if (typeof chunk === "string" || chunk instanceof Uint8Array) {
					pending +=
						typeof chunk === "string"
							? chunk
							: Buffer.from(chunk).toString("utf8");
					const lines = pending.split(/\r?\n/);
					pending = lines.pop() ?? "";
					for (const line of lines) emit(line, severityNumber, severityText);
					if (pending.length > 16_384) {
						emit(pending, severityNumber, severityText);
						pending = "";
					}
				}
				return originalWrite(...(args as Parameters<typeof stream.write>));
			}) as typeof stream.write;
			return () => {
				if (pending) emit(pending, severityNumber, severityText);
				pending = "";
			};
		};
		const emit = (
			body: string,
			severityNumber: SeverityNumber,
			severityText: string,
		) => {
			const cleanBody = body.replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, "");
			if (cleanBody.trim()) {
				logger.emit({ severityNumber, severityText, body: cleanBody });
			}
		};

		const flushStdout = captureStream(
			process.stdout,
			SeverityNumber.INFO,
			"INFO",
		);
		const flushStderr = captureStream(
			process.stderr,
			SeverityNumber.ERROR,
			"ERROR",
		);

		process.on("beforeExit", () => {
			flushStdout();
			flushStderr();
			void provider.forceFlush().catch(() => undefined);
		});
	}
};
