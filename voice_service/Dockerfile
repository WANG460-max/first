FROM pytorch/pytorch:2.1.0-cuda12.1-cudnn8-runtime

WORKDIR /app

# System dependencies for audio processing
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

# Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Application code
COPY app.py .

# Model cache directory (host mount recommended)
RUN mkdir -p /app/model_cache
ENV MODEL_CACHE_DIR=/app/model_cache
ENV UPLOAD_DIR=/app/uploads

EXPOSE 8001

CMD ["python", "app.py"]
