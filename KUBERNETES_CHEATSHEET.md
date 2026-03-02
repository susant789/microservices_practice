# Kubernetes Cheatsheet - kubectl vs Skaffold

## Prerequisites Setup

### Enable Kubernetes in Docker Desktop
1. Docker Desktop → Settings → Kubernetes → Enable Kubernetes
2. Wait for Kubernetes to start (green indicator)

### Verify Installation
```bash
kubectl version --client
kubectl cluster-info
kubectl get nodes
```

---

## WITHOUT SKAFFOLD (Native kubectl)

### 1. Build Docker Images
```bash
# Build all images
docker build -t susant786/auth:latest ./auth
docker build -t susant786/lifechecker:latest ./lifechecker
docker build -t susant786/assets_management:latest ./assets_management
docker build -t susant786/template_builder:latest ./template_builder
docker build -t susant786/websocket:latest ./websocket

# Or use docker-compose to build
docker-compose build
```

### 2. Push Images (if using remote registry)
```bash
docker push susant786/auth:latest
docker push susant786/lifechecker:latest
# ... etc
```

### 3. Deploy to Kubernetes
```bash
# Apply all deployments at once
kubectl apply -f k8s/

# Or apply individually
kubectl apply -f k8s/auth.deployement.yaml
kubectl apply -f k8s/lifechecker.deployement.yaml
kubectl apply -f k8s/assets_management.deployement.yaml
kubectl apply -f k8s/template.deployement.yaml
kubectl apply -f k8s/websocket.deployement.yaml
```

### 4. Check Status
```bash
# View all resources
kubectl get all

# View pods
kubectl get pods
kubectl get pods -w  # watch mode

# View services
kubectl get services
kubectl get svc

# View deployments
kubectl get deployments
kubectl get deploy
```

### 5. View Logs
```bash
# Logs from specific pod
kubectl logs <pod-name>
kubectl logs <pod-name> -f  # follow/stream logs

# Logs from deployment
kubectl logs deployment/auth
kubectl logs deployment/assets_management -f
```

### 6. Describe Resources (troubleshooting)
```bash
kubectl describe pod <pod-name>
kubectl describe deployment auth
kubectl describe service assets_management
```

### 7. Update Deployment (after code changes)
```bash
# Rebuild image
docker build -t susant786/auth:latest ./auth

# Restart deployment to pull new image
kubectl rollout restart deployment/auth

# Or delete and reapply
kubectl delete -f k8s/auth.deployement.yaml
kubectl apply -f k8s/auth.deployement.yaml
```

### 8. Delete Resources
```bash
# Delete all
kubectl delete -f k8s/

# Delete specific
kubectl delete deployment auth
kubectl delete service auth
kubectl delete pod <pod-name>
```

---

## WITH SKAFFOLD (Automated)

### 1. Install Skaffold
```bash
# Windows (using Chocolatey)
choco install skaffold

# Or download from: https://skaffold.dev/docs/install/
```

### 2. Initialize Skaffold (if skaffold.yaml doesn't exist)
```bash
skaffold init
```

### 3. Development Mode (Auto-rebuild & Deploy)
```bash
# Start development - watches for file changes
skaffold dev

# Dev mode with cleanup on exit
skaffold dev --cleanup=true

# Dev mode with port forwarding
skaffold dev --port-forward
```

### 4. Build Only
```bash
skaffold build
```

### 5. Deploy Only
```bash
skaffold deploy
```

### 6. Run Once (Build + Deploy)
```bash
skaffold run

# With tail logs
skaffold run --tail
```

### 7. Delete Deployment
```bash
skaffold delete
```

### 8. Debug Mode
```bash
skaffold debug
```

---

## Common kubectl Commands

### Pods
```bash
kubectl get pods                    # List all pods
kubectl get pods -o wide            # More details
kubectl delete pod <pod-name>       # Delete pod
kubectl exec -it <pod-name> -- sh   # Shell into pod
```

### Deployments
```bash
kubectl get deployments
kubectl scale deployment auth --replicas=5
kubectl rollout status deployment/auth
kubectl rollout history deployment/auth
kubectl rollout undo deployment/auth
```

### Services
```bash
kubectl get services
kubectl describe service auth
kubectl port-forward service/auth 8080:80
```

### Namespaces
```bash
kubectl get namespaces
kubectl get pods -n <namespace>
kubectl create namespace dev
```

### Logs & Debugging
```bash
kubectl logs <pod-name>
kubectl logs <pod-name> --previous      # Previous crashed container
kubectl logs -l app=auth                # By label
kubectl top pods                        # Resource usage
kubectl top nodes
```

### Context & Config
```bash
kubectl config get-contexts
kubectl config use-context docker-desktop
kubectl config current-context
```

---

## Quick Workflow Comparison

### Native kubectl Workflow
1. `docker build -t image:tag .`
2. `docker push image:tag` (if needed)
3. `kubectl apply -f k8s/`
4. `kubectl get pods`
5. `kubectl logs deployment/name`
6. Make changes → Repeat steps 1-3

### Skaffold Workflow
1. `skaffold dev`
2. Make changes → Auto rebuilds & redeploys
3. Ctrl+C to stop

---

## Port Forwarding (Access Services Locally)

```bash
# Forward service port to localhost
kubectl port-forward service/auth 3000:80
kubectl port-forward service/assets_management 3004:80

# Forward pod port
kubectl port-forward pod/<pod-name> 3000:3000

# Access at http://localhost:3000
```

---

## Troubleshooting

### Pod not starting
```bash
kubectl describe pod <pod-name>
kubectl logs <pod-name>
kubectl get events --sort-by=.metadata.creationTimestamp
```

### Image pull errors
```bash
# Use local images (for Docker Desktop)
# Set imagePullPolicy: Never or IfNotPresent in deployment yaml
```

### Service not accessible
```bash
kubectl get endpoints
kubectl describe service <service-name>
```

### Reset everything
```bash
kubectl delete all --all
# Or
skaffold delete
```

---

## Your Project Quick Start

### Option 1: kubectl
```bash
docker-compose build
kubectl apply -f k8s/
kubectl get pods -w
kubectl port-forward service/auth 3000:80
```

### Option 2: Skaffold
```bash
skaffold dev --port-forward
# That's it! Auto-rebuilds on changes
```
