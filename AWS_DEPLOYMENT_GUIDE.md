# AWS Deployment Guide - Digital Signage Microservices

## Deployment Options

### Option 1: AWS EKS (Elastic Kubernetes Service) - Recommended
### Option 2: AWS ECS (Elastic Container Service) - Simpler
### Option 3: AWS App Runner - Easiest

---

## OPTION 1: AWS EKS (Kubernetes on AWS)

### Prerequisites
```bash
# Install AWS CLI
# Windows: https://aws.amazon.com/cli/

# Install eksctl
choco install eksctl

# Install kubectl (if not already installed)
choco install kubernetes-cli

# Configure AWS credentials
aws configure
```

### Step 1: Create EKS Cluster
```bash
# Create cluster (takes 15-20 minutes)
eksctl create cluster \
  --name digital-signage-cluster \
  --region us-east-1 \
  --nodegroup-name standard-workers \
  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 3 \
  --managed

# Verify cluster
kubectl get nodes
```

### Step 2: Create ECR Repositories (Container Registry)
```bash
# Create repositories for each service
aws ecr create-repository --repository-name auth --region us-east-1
aws ecr create-repository --repository-name lifechecker --region us-east-1
aws ecr create-repository --repository-name assets-management --region us-east-1
aws ecr create-repository --repository-name template-builder --region us-east-1
aws ecr create-repository --repository-name websocket --region us-east-1
aws ecr create-repository --repository-name schedular --region us-east-1

# Get ECR login
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
```

### Step 3: Build & Push Images to ECR
```bash
# Set your AWS account ID
$AWS_ACCOUNT_ID = "YOUR_ACCOUNT_ID"
$AWS_REGION = "us-east-1"

# Build and push auth
docker build -t auth:latest ./auth
docker tag auth:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/auth:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/auth:latest

# Build and push lifechecker
docker build -t lifechecker:latest ./lifechecker
docker tag lifechecker:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/lifechecker:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/lifechecker:latest

# Build and push assets_management
docker build -t assets-management:latest ./assets_management
docker tag assets-management:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/assets-management:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/assets-management:latest

# Build and push template_builder
docker build -t template-builder:latest ./template_builder
docker tag template-builder:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/template-builder:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/template-builder:latest

# Build and push websocket
docker build -t websocket:latest ./websocket
docker tag websocket:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/websocket:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/websocket:latest

# Build and push schedular
docker build -t schedular:latest ./schedular
docker tag schedular:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/schedular:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/schedular:latest
```

### Step 4: Update K8s Deployments for AWS
Update image paths in all k8s/*.yaml files:
```yaml
# Change from:
image: susant786/auth:latest

# To:
image: <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/auth:latest
imagePullPolicy: Always
```

### Step 5: Deploy to EKS
```bash
# Apply all deployments
kubectl apply -f k8s/

# Check status
kubectl get pods
kubectl get services
kubectl get deployments
```

### Step 6: Expose Services (Load Balancer)
```bash
# Install AWS Load Balancer Controller
eksctl utils associate-iam-oidc-provider --cluster=digital-signage-cluster --approve

# Create IAM policy
curl -o iam_policy.json https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.4.4/docs/install/iam_policy.json
aws iam create-policy --policy-name AWSLoadBalancerControllerIAMPolicy --policy-document file://iam_policy.json

# Install controller
kubectl apply -k "github.com/aws/eks-charts/stable/aws-load-balancer-controller//crds?ref=master"
```

### Step 7: Create Ingress (Optional)
Create `k8s/ingress.yaml`:
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: digital-signage-ingress
  annotations:
    kubernetes.io/ingress.class: alb
    alb.ingress.kubernetes.io/scheme: internet-facing
spec:
  rules:
    - http:
        paths:
          - path: /auth
            pathType: Prefix
            backend:
              service:
                name: auth
                port:
                  number: 80
          - path: /assets
            pathType: Prefix
            backend:
              service:
                name: assets_management
                port:
                  number: 80
```

### Cost Estimate (EKS)
- EKS Cluster: ~$73/month
- EC2 Nodes (2x t3.medium): ~$60/month
- Load Balancer: ~$20/month
- **Total: ~$150-200/month**

---

## OPTION 2: AWS ECS (Simpler Alternative)

### Step 1: Create ECS Cluster
```bash
# Create cluster
aws ecs create-cluster --cluster-name digital-signage-cluster --region us-east-1
```

### Step 2: Create ECR & Push Images (Same as EKS Step 2-3)

### Step 3: Create Task Definitions
Create `ecs-task-definition.json`:
```json
{
  "family": "auth-service",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "auth",
      "image": "<AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/auth:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/auth",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### Step 4: Register Task Definition
```bash
aws ecs register-task-definition --cli-input-json file://ecs-task-definition.json
```

### Step 5: Create ECS Service
```bash
aws ecs create-service \
  --cluster digital-signage-cluster \
  --service-name auth-service \
  --task-definition auth-service \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

### Cost Estimate (ECS Fargate)
- Fargate Tasks (6 services x 2 tasks): ~$80-120/month
- Load Balancer: ~$20/month
- **Total: ~$100-150/month**

---

## OPTION 3: AWS App Runner (Easiest)

### Step 1: Push to ECR (Same as above)

### Step 2: Create App Runner Service (via Console)
1. Go to AWS App Runner Console
2. Click "Create service"
3. Select "Container registry" → ECR
4. Choose your image
5. Configure:
   - Port: 3000
   - Environment: production
   - CPU: 1 vCPU
   - Memory: 2 GB
6. Deploy

### Step 3: Repeat for Each Service

### Cost Estimate (App Runner)
- 6 services with minimal traffic: ~$50-80/month
- **Total: ~$50-80/month**

---

## RECOMMENDED DEPLOYMENT SCRIPT

Create `deploy-to-aws.sh`:
```bash
#!/bin/bash

# Configuration
AWS_ACCOUNT_ID="YOUR_ACCOUNT_ID"
AWS_REGION="us-east-1"
CLUSTER_NAME="digital-signage-cluster"

# Services array
SERVICES=("auth" "lifechecker" "assets-management" "template-builder" "websocket" "schedular")

# Login to ECR
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

# Build, tag, and push all services
for SERVICE in "${SERVICES[@]}"
do
  echo "Building and pushing $SERVICE..."
  
  # Adjust folder name (replace hyphens with underscores for folder paths)
  FOLDER_NAME=$(echo $SERVICE | sed 's/-/_/g')
  
  docker build -t $SERVICE:latest ./$FOLDER_NAME
  docker tag $SERVICE:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$SERVICE:latest
  docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$SERVICE:latest
done

echo "All services pushed to ECR!"

# Deploy to EKS
kubectl apply -f k8s/

echo "Deployment complete!"
```

---

## MONITORING & LOGGING

### CloudWatch Logs
```bash
# Create log groups
aws logs create-log-group --log-group-name /aws/eks/digital-signage

# View logs
aws logs tail /aws/eks/digital-signage --follow
```

### CloudWatch Container Insights
```bash
# Enable Container Insights
aws ecs update-cluster-settings --cluster digital-signage-cluster --settings name=containerInsights,value=enabled
```

---

## CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Login to ECR
        run: |
          aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com
      
      - name: Build and push images
        run: |
          docker build -t auth:latest ./auth
          docker tag auth:latest ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/auth:latest
          docker push ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/auth:latest
      
      - name: Deploy to EKS
        run: |
          aws eks update-kubeconfig --name digital-signage-cluster --region us-east-1
          kubectl apply -f k8s/
```

---

## CLEANUP (To Avoid Charges)

### Delete EKS Cluster
```bash
eksctl delete cluster --name digital-signage-cluster --region us-east-1
```

### Delete ECR Repositories
```bash
aws ecr delete-repository --repository-name auth --force --region us-east-1
# Repeat for all services
```

### Delete ECS Resources
```bash
aws ecs delete-service --cluster digital-signage-cluster --service auth-service --force
aws ecs delete-cluster --cluster digital-signage-cluster
```

---

## Quick Start Commands

### For EKS:
```bash
# 1. Create cluster
eksctl create cluster --name digital-signage-cluster --region us-east-1 --nodes 2

# 2. Create ECR repos
aws ecr create-repository --repository-name auth

# 3. Build & push
./deploy-to-aws.sh

# 4. Deploy
kubectl apply -f k8s/
```

### For ECS:
```bash
# Use AWS Console - easier for first time
# Or use AWS Copilot CLI:
copilot init
copilot deploy
```

### For App Runner:
```bash
# Use AWS Console - simplest option
# Just point to ECR image and deploy
```
