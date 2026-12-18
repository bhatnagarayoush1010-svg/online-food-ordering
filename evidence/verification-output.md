# Verification Evidence — Online Food Ordering System

## 1. Kubernetes Cluster & Resources (Q1)
```text
NAME                                         READY   STATUS    RESTARTS        AGE
pod/backend-deployment-57d9fb96df-6w524      1/1     Running   1 (6m29s ago)   7m5s
pod/frontend-deployment-6d449885dd-lfsgd     1/1     Running   0               7m4s
pod/grafana-deployment-7d4dbcdb6-pfhjc       1/1     Running   0               5m16s
pod/mysql-deployment-57c67b946f-9sjt4        1/1     Running   0               7m5s
pod/prometheus-deployment-656b689856-xntsk   1/1     Running   0               5m17s

NAME                         TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)          AGE
service/backend-service      ClusterIP   10.96.42.102    <none>        8080/TCP         7m5s
service/frontend-service     NodePort    10.96.127.181   <none>        80:30080/TCP     7m4s
service/grafana-service      NodePort    10.96.147.139   <none>        3000:30300/TCP   5m16s
service/mysql-service        ClusterIP   10.96.206.102   <none>        3306/TCP         7m5s
service/prometheus-service   NodePort    10.96.147.124   <none>        9090:30090/TCP   5m17s

NAME                              STATUS   VOLUME                                     CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
persistentvolumeclaim/mysql-pvc   Bound    pvc-ff38753f-e9e4-4320-9134-7a91b1009e4c   1Gi        RWO            standard       <unset>                 7m5s
```

## 2. API & Health Verification (Q1)
- **Frontend (GET http://localhost:30080/)**: HTTP 200
- **Health (GET http://localhost:30080/health)**: $health
- **Menu (GET http://localhost:30080/api/menu)**:
```json
[{"id":1,"name":"Margherita Pizza","description":"Classic wood-fired pizza with fresh mozzarella and basil","category":"Pizza","price":12.99,"available":true},{"id":2,"name":"Veggie Burger","description":"Grilled plant-based patty with cheddar, lettuce, and house sauce","category":"Burgers","price":9.99,"available":true},{"id":3,"name":"Paneer Tikka Bowl","description":"Spiced grilled paneer over basmati rice with mint chutney","category":"Bowls","price":11.49,"available":true},{"id":4,"name":"Pasta Alfredo","description":"Fettuccine tossed in creamy parmesan garlic sauce","category":"Pasta","price":13.49,"available":true},{"id":5,"name":"Crispy Fries","description":"Golden seasoned potato fries with truffle mayo","category":"Sides","price":4.99,"available":true},{"id":6,"name":"Mango Lassi","description":"Chilled sweet yogurt smoothie blended with Alphonso mango","category":"Beverages","price":4.49,"available":true}]
```
- **Demo Order (POST http://localhost:30080/api/orders)**:
```json
{"id":2,"customerName":"Ayoush","itemName":"Paneer Tikka Bowl","quantity":1,"totalPrice":11.49,"status":"PLACED","createdAt":"2026-12-18T08:50:41.485947618Z"}
```

## 3. Prometheus Scrape Targets & PromQL Queries (Q2)
```text
job                   health scrapeUrl                                                                      
---                   ------ ---------                                                                      
food-ordering-backend up     http://backend-service.food-ordering.svc.cluster.local:8080/actuator/prometheus
prometheus            up     http://localhost:9090/metrics
```

- **Query 1 — HTTP Request Rate**:
  sum(rate(http_server_requests_seconds_count[5m]))
  Result: $q1

- **Query 2 — 95th Percentile HTTP Response Latency**:
  histogram_quantile(0.95, sum by (le) (rate(http_server_requests_seconds_bucket[5m])))
  Result: $q2

- **Query 3 — HTTP 5xx Response Rate**:
  sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))
  Result: $q3

## 4. Grafana Alert Rule Evaluation State (Q2)
```json
{"status":"success","data":{"groups":[{"name":"food-ordering-alerts","file":"Food Ordering","rules":[{"state":"inactive","name":"High P95 HTTP Response Latency","query":"histogram_quantile(0.95, sum by (le) (rate(http_server_requests_seconds_bucket[5m]))) | sum(rate(http_server_requests_seconds_count[5m]))","duration":120,"annotations":{"description":"Triggered only when request rate \u003e 0.05 req/s to prevent false alerts during zero-traffic periods.","summary":"95th percentile HTTP response latency exceeded 1 second for 2 consecutive minutes"},"alerts":[{"labels":{"alertname":"High P95 HTTP Response Latency","grafana_folder":"Food Ordering","service":"food-ordering-backend","severity":"warning"},"annotations":{"description":"Triggered only when request rate \u003e 0.05 req/s to prevent false alerts during zero-traffic periods.","summary":"95th percentile HTTP response latency exceeded 1 second for 2 consecutive minutes"},"state":"Normal","activeAt":"2026-12-18T08:46:30Z","value":""}],"totals":{"normal":1},"totalsFiltered":{"normal":1},"labels":{"service":"food-ordering-backend","severity":"warning"},"health":"ok","type":"alerting","lastEvaluation":"2026-12-18T08:50:30Z","evaluationTime":0.00604013}],"totals":{"inactive":1},"interval":30,"lastEvaluation":"2026-12-18T08:50:30Z","evaluationTime":0.00604013}],"totals":{"inactive":1}}}
```
