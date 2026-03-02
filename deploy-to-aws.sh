#!/bin/bash

# AWS Deployment Script for Digital Signage Microservices
# Usage: ./deploy-to-aws.sh

set -e

# Configuration - UPDATE THESE VALUES
AWS_ACCOUNT_ID="YOUR_AWS_ACCOUNT_ID"
AWS_REGION="us-east-1"
CLUSTER_NAME="digital-signage-cluster"

# Color output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=== AWS Deployment Script ===${NC}"

# Check if AWS CLI is configured
if ! aws sts get-caller-identity &> /dev/null; then
    echo "Error: AWS CLI not configured. Run 'aws configure' first."
    exit 1
fi

# Services configuration
declare -A SERVICES=(
    ["auth"]="./auth"
    ["lifechecker"]="./lifechecker"
    ["assets-management"]="./assets_management"
    ["template-builder"]="./template_builder"
    ["websocket"]="./websocket"
    ["schedular"]="./schedular"
)

# Step 1: Create ECR repositories if they don't exist
echo -e "${GREEN}Step 1: Creating ECR repositories...${NC}"
for SERVICE in "${!SERVICES[@]}"
do
    if ! aws ecr describe-repositories --repository-names $SERVICE --region $AWS_REGION &> /dev/null; then
        echo "Creating repository: $SERVICE"
        aws ecr create-repository --repository-name $SERVICE --region $AWS_REGION
    else
        echo "Repository $SERVICE already exists"
    fi
done

# Step 2: Login to ECR
echo -e "${GREEN}Step 2: Logging into ECR...${NC}"
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

# Step 3: Build, tag, and push all services
echo -e "${GREEN}Step 3: Building and pushing Docker images...${NC}"
for SERVICE in "${!SERVICES[@]}"
do
    FOLDER=${SERVICES[$SERVICE]}
    IMAGE_URI="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$SERVICE:latest"
    
    echo "Building $SERVICE from $FOLDER..."
    docker build -t $SERVICE:latest $FOLDER
    
    echo "Tagging $SERVICE..."
    docker tag $SERVICE:latest $IMAGE_URI
    
    echo "Pushing $SERVICE to ECR..."
    docker push $IMAGE_URI
    
    echo -e "${GREEN}✓ $SERVICE deployed to ECR${NC}"
done

# Step 4: Update kubeconfig for EKS
echo -e "${GREEN}Step 4: Updating kubeconfig for EKS...${NC}"
aws eks update-kubeconfig --name $CLUSTER_NAME --region $AWS_REGION

# Step 5: Deploy to Kubernetes
echo -e "${GREEN}Step 5: Deploying to Kubernetes...${NC}"
kubectl apply -f k8s/

# Step 6: Check deployment status
echo -e "${GREEN}Step 6: Checking deployment status...${NC}"
kubectl get deployments
kubectl get pods
kubectl get services

echo -e "${GREEN}=== Deployment Complete! ===${NC}"
echo "Run 'kubectl get pods -w' to watch pod status"
echo "Run 'kubectl logs deployment/<service-name>' to view logs"
