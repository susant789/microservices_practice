# AWS Infrastructure Setup Script
# Run this ONCE to create EKS cluster and initial setup

# Configuration
$AWS_REGION = "us-east-1"
$CLUSTER_NAME = "digital-signage-cluster"
$NODE_TYPE = "t3.medium"
$NODE_COUNT = 2

Write-Host "=== AWS Infrastructure Setup ===" -ForegroundColor Blue
Write-Host "This will create an EKS cluster. This takes 15-20 minutes." -ForegroundColor Yellow
Write-Host ""

$confirmation = Read-Host "Continue? (yes/no)"
if ($confirmation -ne "yes") {
    Write-Host "Setup cancelled."
    exit
}

# Step 1: Create EKS Cluster
Write-Host "Step 1: Creating EKS cluster..." -ForegroundColor Green
eksctl create cluster `
    --name $CLUSTER_NAME `
    --region $AWS_REGION `
    --nodegroup-name standard-workers `
    --node-type $NODE_TYPE `
    --nodes $NODE_COUNT `
    --nodes-min 1 `
    --nodes-max 4 `
    --managed

# Step 2: Verify cluster
Write-Host "Step 2: Verifying cluster..." -ForegroundColor Green
kubectl get nodes

# Step 3: Create namespace (optional)
Write-Host "Step 3: Creating namespace..." -ForegroundColor Green
kubectl create namespace digital-signage --dry-run=client -o yaml | kubectl apply -f -

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host "Cluster Name: $CLUSTER_NAME"
Write-Host "Region: $AWS_REGION"
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Update AWS_ACCOUNT_ID in deploy-to-aws.ps1"
Write-Host "2. Run: .\deploy-to-aws.ps1"
