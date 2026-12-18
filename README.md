# Online Food Ordering System — Kubernetes Deployment & Monitoring

Complete fullstack **Online Food Ordering System** (Angular 17 + Java 17 Spring Boot 3 + MySQL 8) containerized with multi-stage Dockerfiles, deployed on Kubernetes, and monitored with Prometheus and Grafana.

---

## Project Structure

```text
online-food-ordering/
├── backend/                          # Spring Boot REST API + Actuator + Micrometer Prometheus
│   ├── src/main/java/com/foodordering/
│   ├── src/main/resources/application.yml
│   ├── pom.xml
│   └── Dockerfile
├── frontend/                         # Angular 17 SPA + Nginx reverse proxy
│   ├── src/
│   ├── nginx.conf
│   ├── package.json
│   └── Dockerfile
├── k8s/                              # Q1: Kubernetes manifests (namespace: food-ordering)
│   ├── 00-namespace.yaml
│   ├── 01-configmap.yaml
│   ├── 02-secret.yaml
│   ├── 03-mysql-pvc.yaml
│   ├── 04-mysql-deployment.yaml
│   ├── 05-mysql-service.yaml
│   ├── 06-backend-deployment.yaml
│   ├── 07-backend-service.yaml
│   ├── 08-frontend-deployment.yaml
│   ├── 09-frontend-service.yaml
│   └── 10-ingress.yaml
├── monitoring/                       # Q2: Prometheus & Grafana configs
│   ├── prometheus/
│   │   ├── prometheus.yml
│   │   ├── prometheus-config.yaml
│   │   └── prometheus-deployment.yaml
│   └── grafana/
│       ├── food-ordering-dashboard.json
│       ├── grafana-datasource.yaml
│       ├── alert-rule.yaml
│       └── grafana-deployment.yaml
├── PR_TEMPLATE.md                    # Pull Request description template
└── README.md
```

---

## Q1: Docker Containerization & Kubernetes Deployment

### 1. Build and Push Docker Images

Replace `<DOCKERHUB_USERNAME>` with your Docker Hub username:

```bash
docker login

# Build & push backend
docker build -t <DOCKERHUB_USERNAME>/food-ordering-backend:1.0.0 ./backend
docker push <DOCKERHUB_USERNAME>/food-ordering-backend:1.0.0

# Build & push frontend
docker build -t <DOCKERHUB_USERNAME>/food-ordering-frontend:1.0.0 ./frontend
docker push <DOCKERHUB_USERNAME>/food-ordering-frontend:1.0.0
```

Update `image:` in `k8s/06-backend-deployment.yaml` and `k8s/08-frontend-deployment.yaml` with `<DOCKERHUB_USERNAME>`.

### 2. Deploy to Kubernetes (Minikube / Kind / Docker Desktop)

```bash
kubectl apply -f k8s/00-namespace.yaml
kubectl apply -f k8s/01-configmap.yaml
kubectl apply -f k8s/02-secret.yaml
kubectl apply -f k8s/03-mysql-pvc.yaml
kubectl apply -f k8s/04-mysql-deployment.yaml
kubectl apply -f k8s/05-mysql-service.yaml
kubectl apply -f k8s/06-backend-deployment.yaml
kubectl apply -f k8s/07-backend-service.yaml
kubectl apply -f k8s/08-frontend-deployment.yaml
kubectl apply -f k8s/09-frontend-service.yaml
# Optional if Ingress controller is enabled:
kubectl apply -f k8s/10-ingress.yaml
```

### 3. Verify Q1 Deployment

```bash
kubectl get pods -n food-ordering
kubectl get svc -n food-ordering
kubectl get pvc -n food-ordering
```

Access the frontend:
- **Minikube**: `minikube service frontend-service -n food-ordering --url`
- **NodePort**: `http://<NODE_IP>:30080`
- **Port-Forward**: `kubectl port-forward -n food-ordering svc/frontend-service 8081:80` → `http://localhost:8081`

Test API endpoints directly (via port-forward or frontend proxy):

```bash
# Menu retrieval
curl http://localhost:8081/api/menu

# Demo order submission
curl -X POST http://localhost:8081/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Alex","itemName":"Margherita Pizza","quantity":2,"totalPrice":25.98}'

# Health & Prometheus metrics
curl http://localhost:8081/health
curl http://localhost:8081/actuator/prometheus
```

---

## Q2: Performance Monitoring, Dashboarding & Alerting

### 1. Deploy Prometheus & Grafana

```bash
# Deploy Prometheus
kubectl apply -f monitoring/prometheus/prometheus-config.yaml
kubectl apply -f monitoring/prometheus/prometheus-deployment.yaml

# Create Grafana dashboard ConfigMap from exported JSON and deploy Grafana
kubectl create configmap grafana-dashboard-json -n food-ordering \
  --from-file=food-ordering-dashboard.json=monitoring/grafana/food-ordering-dashboard.json
kubectl apply -f monitoring/grafana/grafana-deployment.yaml
```

Access UIs:
- **Prometheus**: `http://<NODE_IP>:30090` (or `kubectl port-forward -n food-ordering svc/prometheus-service 9090:9090`) → Check **Status → Targets** to confirm `food-ordering-backend` is **UP**.
- **Grafana**: `http://<NODE_IP>:30300` (or `kubectl port-forward -n food-ordering svc/grafana-service 3000:3000`), login `admin` / `admin`.

### 2. Required PromQL Queries & Explanations

1. **HTTP Request Rate**:
   ```promql
   sum(rate(http_server_requests_seconds_count[5m]))
   ```
   Calculates total HTTP requests per second across all endpoints over a 5-minute sliding window.

2. **95th Percentile HTTP Response Latency**:
   ```promql
   histogram_quantile(
     0.95,
     sum by (le) (
       rate(http_server_requests_seconds_bucket[5m])
     )
   )
   ```
   Computes the 95th percentile response time in seconds from Micrometer histogram buckets (`http.server.requests` percentile histogram enabled in `application.yml`).

3. **HTTP 5xx Response Rate**:
   ```promql
   sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))
   ```
   Tracks server-side 5xx error requests per second.

### 3. Alert Rule & Controlled Latency Demonstration

The provisioned Grafana alert rule **High P95 HTTP Response Latency** (`monitoring/grafana/alert-rule.yaml`):
- **Condition**: `$A > 1 && $B > 0.05` where `$A` is P95 latency (seconds) and `$B` is request rate (`req/s`). The minimum-traffic guard (`> 0.05 req/s`) prevents false alerts when there is no traffic.
- **Evaluation interval**: `30s`, **Pending period (`for`)**: `2m` (2 consecutive minutes).

To trigger the alert in a controlled way for screenshot evidence, send slow requests using the built-in `delayMs` parameter for ~3 minutes:

```bash
for i in $(seq 1 90); do
  curl -s "http://localhost:8081/api/menu?delayMs=1500" > /dev/null
  sleep 2
done
```

---

## Live Access URLs & Verification Evidence (Kind Cluster)
- **Application (Frontend + API Proxy)**: `http://localhost:30080`
- **Prometheus UI**: `http://localhost:30090`
- **Grafana UI**: `http://localhost:30300` (`admin` / `admin`)
- **Verification Output**: [`evidence/verification-output.md`](evidence/verification-output.md)
- **Screenshots**: [`evidence/screenshots/`](evidence/screenshots/)
