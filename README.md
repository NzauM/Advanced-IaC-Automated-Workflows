# AdvancedIaC - AWS Step Functions Workflow

A comprehensive Infrastructure as Code project demonstrating AWS CDK with AWS Step Functions, Lambda, and SSM Parameter Store. This project showcases resilient serverless architecture with error handling and automated deployment pipelines.

## Project Overview

This project implements an automated workflow that demonstrates:
- **AWS CDK** for Infrastructure as Code
- **AWS Step Functions** for orchestrating serverless workflows
- **AWS Lambda** for compute tasks
- **AWS Systems Manager (SSM)** for configuration management
- **Error handling and retry logic** for resilient architectures
- **CloudWatch** integration for monitoring and logging

## Architecture

The solution consists of the following AWS components:

### 1. SSM Parameter Store
Stores application configuration as a secure parameter (`/app/config/greetings`) that contains the greeting message: *"Hello from CI/CD Automated Infrastructure!"*

### 2. Lambda Function (WorkflowTask)
A Node.js 22.x Lambda function that:
- Retrieves the greeting message from SSM Parameter Store
- Logs the retrieved value to CloudWatch
- Returns the greeting in a structured format

### 3. Step Function State Machine
Implements a resilient workflow with the following flow:

```
Invoke Task (Lambda) → Success: Pass State
                    → Failure: Fail State
```

#### State Machine Features:
- **Invoke Task**: Executes the Lambda function with a maximum of 2 retries on failure
- **Pass State**: Terminal success state indicating successful workflow execution
- **Fail State**: Terminal failure state that captures actual error details from Lambda failures

## Workflow States

### Pass State (Success Path)
When the Lambda function executes successfully, the workflow transitions to the Pass State:

![Pass State](images/stepfunctionpasststate.png)

The Pass State acts as a terminal state indicating successful completion of the workflow.

### Fail State (Error Path)
If the Lambda function fails after exhausting retries, the workflow transitions to the Fail State:

![Fail State](images/stepfunctionfailstate.png)

The Fail State captures the actual error message and cause from the Lambda invocation, providing clear visibility into what went wrong.

## Monitoring & Logging

All Lambda executions are logged to CloudWatch Logs, where you can monitor:
- Function execution status
- Retrieved configuration values
- Any errors or exceptions

![CloudWatch Logs](images/loggedfromcloudwatch.png)

The logs show the greeting message retrieved from SSM Parameter Store during each execution.

## CDK Pipeline

This project includes a fully automated CI/CD pipeline built with AWS CDK Pipelines:

![Pipeline Overview](images/pipelineoverview.png)

When you push to the `master` branch, the pipeline:
1. Pulls the latest code from GitHub
2. Installs dependencies (`npm ci`)
3. Builds the project (`npm run build`)
4. Synthesizes the CDK stack (`cdk synth`)
5. Deploys to AWS

This ensures your infrastructure is always in sync with your code repository.

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- AWS CDK CLI (`npm install -g aws-cdk`)
- AWS credentials configured
- AWS Account with sufficient permissions

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd AdvancedIaC
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

### Deployment

1. **Synthesize the stack**
   ```bash
   cdk synth
   ```

2. **Review changes**
   ```bash
   cdk diff
   ```

3. **Deploy to AWS**
   ```bash
   cdk deploy
   ```

## Project Structure

```
AdvancedIaC/
├── bin/
│   └── advanced_ia_c.ts           # CDK app entry point
├── lib/
│   └── advanced_ia_c-stack.ts     # Main stack definition
├── lambda/
│   └── index.js                   # Lambda function code
├── test/
│   └── advanced_ia_c.test.ts      # Unit tests
├── images/                        # Documentation images
├── package.json
├── tsconfig.json
├── cdk.json
└── README.md
```

## Error Handling & Resilience

The state machine implements resilient architecture patterns:

1. **Automatic Retries**: Lambda invocations are retried up to 2 times on failure
2. **Error Catching**: Failed tasks transition to a dedicated Fail State
3. **Error Visibility**: Actual error messages and causes are captured and logged

## Testing

Run unit tests to validate the stack:
```bash
npm test
```

## Available Commands

- `npm run build` - Compile TypeScript to JavaScript
- `npm run watch` - Watch mode for continuous compilation
- `npm test` - Run Jest tests
- `cdk synth` - Synthesize the stack
- `cdk deploy` - Deploy to AWS
- `cdk diff` - Show differences since last deployment
- `cdk destroy` - Remove the stack from AWS

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
