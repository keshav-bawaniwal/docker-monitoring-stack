# Docker Monitoring Stack

A small app with Prometheus and Grafana, started together with Docker Compose. I made it to learn the basics of monitoring.

## How it works

```
app  --/metrics-->  Prometheus  -->  Grafana
                        |
                    alert rule
```

The app counts its requests and shows the numbers at `/metrics`. Prometheus reads them every 5 seconds and stores them. Grafana draws graphs from Prometheus.

## Technologies

Node.js, Docker Compose, Prometheus, Grafana.

## Run it

You need [Docker](https://docs.docker.com/get-docker/) with Docker Compose. Commands are written for Bash (Git Bash on Windows).

```bash
git clone https://github.com/keshav-bawaniwal/docker-monitoring-stack.git
cd docker-monitoring-stack
cp .env.example .env      # then edit .env and set your own password
docker compose up -d --build
```

| Page | Address |
|---|---|
| App | http://localhost:3000 |
| Metrics | http://localhost:3000/metrics |
| Prometheus | http://localhost:9090 |
| Grafana (user `admin`) | http://localhost:3001 |

In Grafana open **Dashboards > App Overview**.

Make some traffic:

```bash
for i in $(seq 1 100); do curl -s localhost:3000/ > /dev/null; done
for i in $(seq 1 20); do curl -s localhost:3000/error > /dev/null; done
```

Test the alert:

```bash
docker compose stop app     # wait about 40 seconds, then open http://localhost:9090/alerts
docker compose start app
```

Stop everything:

```bash
docker compose down
```

## Files

| File | Purpose |
|---|---|
| `docker-compose.yml` | Starts the three containers |
| `app/server.js` | The app and its `/metrics` page |
| `app/Dockerfile` | Builds the app image |
| `prometheus/prometheus.yml` | What to collect and how often |
| `prometheus/alerts.yml` | The "app is down" alert |
| `grafana/provisioning/` | Connects Grafana to Prometheus and loads the dashboard |
| `grafana/dashboards/app-overview.json` | The dashboard |
| `.env.example` | Example settings |

## Problems you might see

- **`Set GRAFANA_PASSWORD in the .env file`**: create the `.env` file first.
- **`port is already allocated`**: stop whatever uses port 3000, 3001 or 9090.
- **Empty graphs**: make some traffic and wait a few seconds.
- **New password does not work**: run `docker compose down` and start again.

## Interview questions

**What is a metric?**
A number measured over time, such as memory used or requests handled.

**Does the app send data to Prometheus?**
No. Prometheus pulls it from `/metrics`. This is called scraping.

**What is the difference between a counter and a gauge?**
A counter only goes up (total requests). A gauge goes up and down (memory).

**Why use `rate()` on a counter?**
The total keeps growing. `rate()` shows how fast it grows, which means requests per second.

**How does Prometheus find the app?**
Docker Compose puts the containers on one network, where the service name `app` works as a host name.

## Limits and ideas to improve

- The alert shows in Prometheus only. Next step: add Alertmanager to send a message.
- Upgrade the pinned image versions from time to time.
- Add CPU and container metrics with cAdvisor.
