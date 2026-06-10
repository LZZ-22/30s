from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from .db import SessionLocal
from .models import Topic
from .services.pipeline import run_pipeline_for_topic
import asyncio

scheduler = AsyncIOScheduler()

async def daily_job():
    db = SessionLocal()
    try:
        topics = db.query(Topic).all()
        for topic in topics:
            try:
                await run_pipeline_for_topic(topic.id, db)
            except Exception as e:
                print(f"Pipeline failed for topic {topic.id}: {e}")
    finally:
        db.close()

def start_scheduler():
    scheduler.add_job(daily_job, CronTrigger(hour=8, minute=0))
    scheduler.start()
