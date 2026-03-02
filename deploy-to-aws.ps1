# AWS Deployment Script for Digital Signage Microservices (PowerShell)
# Usage: .\deploy-to-aws.ps1

# Configuration - UPDATE THESE VALUES
$AWS_ACCOUNT_ID = "YOUR_AWS_ACCOUNT_ID"
$AWS_REGION = "us-east-1"
$CLUSTER_NAME = "digital-signage-cluster"

Write-Host "=== AWS Deployment Script ===" -ForegroundColor Blue

# Check if AWS CLI is configured
try {
    aws sts get-caller-identity | Out-Null
} catch {
    Write-Host "Error: AWS CLI not configured. Run 'aws configure' first." -ForegroundColor Red
    exit 1
}

# Services configuration
$SERVICES = @{
    "auth" = "./auth"
    "lifechecker" = "./lifechecker"
    "assets-management" = "./assets_management"
    "template-builder" = "./template_builder"
    "websocket" = "./websocket"
    "schedular" = "./schedular"
}

# Step 1: Create ECR repositories if they don't exist
Write-Host "Step 1: Creating ECR repositories..." -ForegroundColor Green
foreach ($SERVICE in $SERVICES.Keys) {
    try {
        aws ecr describe-repositories --repository-names $SERVICE --region $AWS_REGION 2>$null | Out-Null
        Write-Host "Repository $SERVICE already exists"
    } catch {
        Write-Host "Creating repository: $SERVICE"
        aws ecr create-repository --repository-name $SERVICE --region $AWS_REGION
    }
}

# Step 2: Login to ECR
Write-Host "Step 2: Logging into ECR..." -ForegroundColor Green
$ECR_PASSWORD = aws ecr get-login-password --region $AWS_REGION
$ECR_PASSWORD | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"

# Step 3: Build, tag, and push all services
Write-Host "Step 3: Building and pushing Docker images..." -ForegroundColor Green
foreach ($SERVICE in $SERVICES.Keys) {
    $FOLDER = $SERVICES[$SERVICE]
    $IMAGE_URI = "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/${SERVICE}:latest"
    
    Write-Host "Building $SERVICE from $FOLDER..."
    docker build -t "${SERVICE}:latest" $FOLDER
    
    Write-Host "Tagging $SERVICE..."
    docker tag "${SERVICE}:latest" $IMAGE_URI
    
    Write-Host "Pushing $SERVICE to ECR..."
    docker push $IMAGE_URI
    
    Write-Host "✓ $SERVICE deployed to ECR" -ForegroundColor Green
}

# Step 4: Update kubeconfig for EKS
Write-Host "Step 4: Updating kubeconfig for EKS..." -ForegroundColor Green
aws eks update-kubeconfig --name $CLUSTER_NAME --region $AWS_REGION

# Step 5: Deploy to Kubernetes
Write-Host "Step 5: Deploying to Kubernetes..." -ForegroundColor Green
kubectl apply -f k8s/

# Step 6: Check deployment status
Write-Host "Step 6: Checking deployment status..." -ForegroundColor Green
kubectl get deployments
kubectl get pods
kubectl get services

Write-Host "=== Deployment Complete! ===" -ForegroundColor Green
Write-Host "Run 'kubectl get pods -w' to watch pod status"
Write-Host "Run 'kubectl logs deployment/<service-name>' to view logs"
