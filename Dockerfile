# ---- Build the React frontend ----
FROM node:20-slim AS web
WORKDIR /web
COPY web/package.json web/yarn.lock ./
RUN corepack enable && yarn install --frozen-lockfile
COPY web/ ./
RUN yarn build

# ---- Python backend ----
FROM python:3.12-slim
# Hugging Face Spaces runs containers as uid 1000
RUN useradd -m -u 1000 user
USER user
ENV PATH="/home/user/.local/bin:$PATH" \
    KAGGLEHUB_CACHE=/home/user/kagglehub \
    PYTHONUNBUFFERED=1 \
    PORT=7860
WORKDIR /home/user/app

COPY --chown=user requirements.txt ./
RUN pip install --no-cache-dir --user -r requirements.txt

# Bake the dataset into the image so the app doesn't download it on every boot
RUN python -c "import kagglehub; kagglehub.dataset_download('amitanshjoshi/spotify-1million-tracks')"

COPY --chown=user alg.py server.py ./
COPY --chown=user --from=web /web/dist ./web/dist

EXPOSE 7860
# --preload loads the dataset/model once before forking
CMD ["sh", "-c", "exec gunicorn server:app --preload --workers 1 --threads 4 --timeout 120 --bind 0.0.0.0:$PORT"]
