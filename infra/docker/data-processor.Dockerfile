FROM python:3.12-slim as base
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy poetry files
COPY pyproject.toml poetry.lock ./

# Install poetry and dependencies
RUN pip install poetry
RUN poetry config virtualenvs.create false
RUN poetry install --only=main

# Copy application code
COPY python_services/data-processor ./python_services/data-processor

FROM python:3.12-slim as prod
WORKDIR /app

# Copy installed packages and application
COPY --from=base /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=base /usr/local/bin /usr/local/bin
COPY --from=base /app/python_services/data-processor ./python_services/data-processor

# Create non-root user
RUN useradd --create-home --shell /bin/bash app
USER app

# For development - just keep container running to see logs
# CMD ["tail", "-f", "/dev/null"]

# For production, uncomment the line below and comment the line above
ENTRYPOINT ["python", "python_services/data-processor/main.py"]