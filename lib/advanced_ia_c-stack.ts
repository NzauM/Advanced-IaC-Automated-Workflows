import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
// import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as ssm from 'aws-cdk-lib/aws-ssm'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as tasks from 'aws-cdk-lib/aws-stepfunctions-tasks'
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions'

export class AdvancedIaCStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // The code that defines your stack goes here

    // example resource
    // const queue = new sqs.Queue(this, 'AdvancedIaCQueue', {
    //   visibilityTimeout: cdk.Duration.seconds(300)
    // });

    // 1. Create SSM Parameter
    const configParam = new ssm.StringParameter(this, 'AppGreeting', {
      parameterName: '/app/config/greetings',
      stringValue: 'Hello from CI/CD Automated Infrastructure!',
    });

    // 2. Create Lambda
    const myLambda = new lambda.Function(this, 'WorkflowTask', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
         const  {SSMClient, GetParameterCommand} = require('@aws-sdk/client-ssm')
        
        exports.handler = async (event) => {
          const client = new SSMClient({ region: process.env.AWS_REGION });
          const command = new GetParameterCommand({ Name: '/app/config/greetings' });
          const response = await client.send(command);
          console.log('The greeting is : ',response.Parameter.Value)
          return { greeting: response.Parameter.Value };
        };`)
    });

    // Permission for lambda function to read the SSM paramter
    configParam.grantRead(myLambda)

    // 3. Create Step Function Task with Retries
    const submitTask = new tasks.LambdaInvoke(this, 'Invoke Task', {
      lambdaFunction: myLambda,
    });

    submitTask.addRetry({ maxAttempts: 2 });

    // 4. Define States
    const passState = new stepfunctions.Pass(this, 'Success Pass State', {
      comment: 'Task execution succeeded',
    });

    const failState = new stepfunctions.Fail(this, 'Failure State', {
      cause: '$.error.Cause',
      error: '$.error.Error',
    });

    // Chain states: Invoke Task → Pass State (on success)
    submitTask.next(passState);

    // Add catch to the task: Invoke Task → Fail State (on error)
    submitTask.addCatch(failState);

    // 5. Define State Machine with chained states
    const definition = submitTask;

    new stepfunctions.StateMachine(this, 'MyStateMachine', {
      definition,
    });
    
  }
}
