# Pull Request: Online Food Ordering System — Kubernetes Deployment & Monitoring

## Student Details
- **Name**: Ayoush Bhatnagar
- **University Roll Number**: 202401100400062
- **GitHub Repository URL**: https://github.com/bhatnagarayoush1010-svg/online-food-ordering

## Deployment Details
- **Kubernetes Cluster**: Kind (`food-ordering`)
- **Namespace**: `food-ordering`
- **Frontend Image**: `food-ordering-frontend:1.0.0`
- **Backend Image**: `food-ordering-backend:1.0.0`
- **Application URL**: `http://localhost:30080`
- **Prometheus URL**: `http://localhost:30090`
- **Grafana URL**: `http://localhost:30300`

## Summary of Completed Tasks
### Q1: Containerization & Kubernetes Deployment
- Built multi-stage Dockerfiles for Angular frontend (`frontend/Dockerfile`) and Spring Boot backend (`backend/Dockerfile`).
- Configured MySQL connection via environment variables and Kubernetes Service DNS (`mysql-service.food-ordering.svc.cluster.local`).
- Created Kubernetes manifests (`k8s/`) for Namespace, ConfigMap, Secret, MySQL PVC, Deployments, ClusterIP Services, NodePort Service, and Ingress.
- Configured resource requests/limits and `/health` liveness & readiness probes.

### Q2: Performance Monitoring, Dashboarding & Alerting
- Enabled Spring Boot Actuator & Micrometer Prometheus registry with HTTP histogram buckets at `/actuator/prometheus`.
- Configured Prometheus (`monitoring/prometheus/`) to scrape `backend-service.food-ordering.svc.cluster.local:8080`.
- Built and exported Grafana dashboard **Food Ordering Application Performance** (`monitoring/grafana/food-ordering-dashboard.json`) with request rate, P95 latency, 5xx error rate, and backend availability panels.
- Configured Grafana alert rule **High P95 HTTP Response Latency** (`> 1s` for `2m` with minimum-traffic guard `> 0.05 req/s`).

## Verification Evidence & Screenshots
- Full CLI & API output: [`evidence/verification-output.md`](evidence/verification-output.md)

### 1. Angular Frontend Application (`http://localhost:30080`)
![Frontend App](https://raw.githubusercontent.com/bhatnagarayoush1010-svg/online-food-ordering/feat/deployment-evidence/evidence/screenshots/01-frontend-app.png)

### 2. Prometheus Scrape Targets (`http://localhost:30090/targets`)
![Prometheus Targets](https://raw.githubusercontent.com/bhatnagarayoush1010-svg/online-food-ordering/feat/deployment-evidence/evidence/screenshots/02-prometheus-targets.png)

### 3. PromQL — HTTP Request Rate & P95 Latency
![PromQL Request Rate](https://raw.githubusercontent.com/bhatnagarayoush1010-svg/online-food-ordering/feat/deployment-evidence/evidence/screenshots/03-prometheus-query1.png)
![PromQL P95 Latency](https://raw.githubusercontent.com/bhatnagarayoush1010-svg/online-food-ordering/feat/deployment-evidence/evidence/screenshots/04-prometheus-query2.png)

### 4. Grafana Dashboard (`Food Ordering Application Performance`)
![Grafana Dashboard](https://raw.githubusercontent.com/bhatnagarayoush1010-svg/online-food-ordering/feat/deployment-evidence/evidence/screenshots/05-grafana-dashboard.png)

### 5. Grafana Alert Rule (`High P95 HTTP Response Latency`)
![Grafana Alert Rule](https://raw.githubusercontent.com/bhatnagarayoush1010-svg/online-food-ordering/feat/deployment-evidence/evidence/screenshots/06-grafana-alert-rule.png)
