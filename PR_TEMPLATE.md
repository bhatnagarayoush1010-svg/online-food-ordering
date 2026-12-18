# Pull Request: Online Food Ordering System — Kubernetes Deployment & Monitoring

## Student Details
- **Name**: <YOUR_FULL_NAME>
- **University Roll Number**: <YOUR_ROLL_NUMBER>
- **Forked Repository URL**: <YOUR_GITHUB_FORK_URL>

## Deployment Details
- **Kubernetes Cluster**: <Minikube / Kind / Docker Desktop>
- **Namespace**: `food-ordering`
- **Frontend Image**: `<DOCKERHUB_USERNAME>/food-ordering-frontend:1.0.0`
- **Backend Image**: `<DOCKERHUB_USERNAME>/food-ordering-backend:1.0.0`
- **Application URL**: `http://<NODE_IP>:30080` (or `http://localhost:8081` via port-forward)
- **Prometheus URL**: `http://<NODE_IP>:30090`
- **Grafana URL**: `http://<NODE_IP>:30300`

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
