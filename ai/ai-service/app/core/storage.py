from __future__ import annotations

from abc import ABC, abstractmethod
from pathlib import Path
from typing import BinaryIO

import boto3
from botocore.client import Config

from app.core.config import settings


class StorageProvider(ABC):
    """Storage abstraction so business logic stays independent of local disk or AWS S3."""

    @abstractmethod
    def upload(self, data: bytes | BinaryIO, key: str, content_type: str = "application/octet-stream") -> str:
        raise NotImplementedError

    @abstractmethod
    def download(self, key: str) -> bytes:
        raise NotImplementedError

    @abstractmethod
    def delete(self, key: str) -> None:
        raise NotImplementedError


class LocalStorageProvider(StorageProvider):
    def __init__(self, base_path: str | None = None) -> None:
        self.base_path = Path(base_path or settings.local_storage_path)
        self.base_path.mkdir(parents=True, exist_ok=True)

    def _resolve(self, key: str) -> Path:
        target = (self.base_path / key).resolve()
        if not str(target).startswith(str(self.base_path.resolve())):
            raise ValueError("Invalid storage key path traversal attempt")
        target.parent.mkdir(parents=True, exist_ok=True)
        return target

    def upload(self, data: bytes | BinaryIO, key: str, content_type: str = "application/octet-stream") -> str:
        payload = data if isinstance(data, (bytes, bytearray)) else data.read()
        self._resolve(key).write_bytes(payload)
        return key

    def download(self, key: str) -> bytes:
        return self._resolve(key).read_bytes()

    def delete(self, key: str) -> None:
        target = self._resolve(key)
        if target.exists():
            target.unlink()


class S3CompatibleStorageProvider(StorageProvider):
    def __init__(self, bucket: str | None = None) -> None:
        self.bucket = bucket or settings.minio_bucket_documents
        self.client = boto3.client(
            "s3",
            endpoint_url=settings.minio_endpoint if settings.storage_provider == "minio" else None,
            aws_access_key_id=settings.minio_access_key,
            aws_secret_access_key=settings.minio_secret_key,
            config=Config(signature_version="s3v4"),
        )

    def upload(self, data: bytes | BinaryIO, key: str, content_type: str = "application/octet-stream") -> str:
        payload = data if isinstance(data, (bytes, bytearray)) else data.read()
        self.client.put_object(Bucket=self.bucket, Key=key, Body=payload, ContentType=content_type)
        return key

    def download(self, key: str) -> bytes:
        response = self.client.get_object(Bucket=self.bucket, Key=key)
        return response["Body"].read()

    def delete(self, key: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=key)


def get_storage_provider(bucket: str | None = None) -> StorageProvider:
    if settings.storage_provider == "local":
        return LocalStorageProvider()
    return S3CompatibleStorageProvider(bucket=bucket)

