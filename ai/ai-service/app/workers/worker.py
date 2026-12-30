import asyncio
import json
import logging
import signal

from aiokafka import AIOKafkaConsumer, AIOKafkaProducer

from app.core.config import settings
from app.workers.consumers.handlers import WorkerEventRouter

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("toeic-ai-worker")

TOPICS = [
    "document.uploaded",
    "quiz.generation.requested",
    "assessment.submitted",
]


async def run_worker() -> None:
    stop_event = asyncio.Event()
    loop = asyncio.get_running_loop()
    router = WorkerEventRouter()

    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop_event.set)
        except NotImplementedError:
            pass

    while not stop_event.is_set():
        consumer = AIOKafkaConsumer(
            *TOPICS,
            bootstrap_servers=settings.kafka_bootstrap_servers,
            group_id="toeic-ai-worker",
            enable_auto_commit=False,
            auto_offset_reset="earliest",
        )
        producer = AIOKafkaProducer(bootstrap_servers=settings.kafka_bootstrap_servers)
        try:
            await consumer.start()
            await producer.start()
            logger.info("AI worker connected to Kafka (%s), subscribed to %s", settings.kafka_bootstrap_servers, TOPICS)
            while not stop_event.is_set():
                batch = await consumer.getmany(timeout_ms=1000, max_records=10)
                for tp, messages in batch.items():
                    for msg in messages:
                        logger.info("Received event topic=%s partition=%s offset=%s", tp.topic, tp.partition, msg.offset)
                        outgoing = await router.handle_raw(tp.topic, msg.value)
                        if outgoing is not None:
                            await producer.send_and_wait(
                                outgoing.topic,
                                key=outgoing.key.encode("utf-8"),
                                value=json.dumps(outgoing.envelope).encode("utf-8"),
                            )
                            logger.info("Published %s key=%s", outgoing.topic, outgoing.key)
                    if messages:
                        await consumer.commit({tp: messages[-1].offset + 1})
        except Exception as exc:
            logger.warning("Kafka worker error (%s); retrying in 5s...", exc)
            try:
                await asyncio.wait_for(stop_event.wait(), timeout=5.0)
            except asyncio.TimeoutError:
                pass
        finally:
            await producer.stop()
            await consumer.stop()

    logger.info("AI worker shut down cleanly")


if __name__ == "__main__":
    asyncio.run(run_worker())
