#!/usr/bin/env node
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib';
import { CartApiStack } from '../lib/cart-api-stack';

const app = new cdk.App();

new CartApiStack(app, 'CartApiStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    // Deploy in the same region as the RDS instance (override via env).
    region: process.env.CDK_DEPLOY_REGION || 'us-east-1',
  },
});
