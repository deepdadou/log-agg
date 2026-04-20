const LogAggregator = require('../src/index.js');
const fs = require('fs');
const path = require('path');

async function runTests() {
  console.log('Running log-agg tests...\n');
  
  const aggregator = new LogAggregator();
  let passed = 0;
  let failed = 0;

  // Test 1: Parse source
  try {
    const source = aggregator.parseSource('docker:myapp');
    if (source.type === 'docker' && source.identifier === 'myapp') {
      console.log('✓ Test 1 passed: Parse docker source');
      passed++;
    } else {
      throw new Error('Invalid parsed source');
    }
  } catch (e) {
    console.log('✗ Test 1 failed:', e.message);
    failed++;
  }

  // Test 2: Parse file source
  try {
    const source = aggregator.parseSource('file:/var/log/test.log');
    if (source.type === 'file' && source.identifier === '/var/log/test.log') {
      console.log('✓ Test 2 passed: Parse file source');
      passed++;
    } else {
      throw new Error('Invalid parsed source');
    }
  } catch (e) {
    console.log('✗ Test 2 failed:', e.message);
    failed++;
  }

  // Test 3: Parse k8s source
  try {
    const source = aggregator.parseSource('k8s:my-pod-123');
    if (source.type === 'k8s' && source.identifier === 'my-pod-123') {
      console.log('✓ Test 3 passed: Parse k8s source');
      passed++;
    } else {
      throw new Error('Invalid parsed source');
    }
  } catch (e) {
    console.log('✗ Test 3 failed:', e.message);
    failed++;
  }

  // Test 4: Parse journald source
  try {
    const source = aggregator.parseSource('journald:nginx.service');
    if (source.type === 'journald' && source.identifier === 'nginx.service') {
      console.log('✓ Test 4 passed: Parse journald source');
      passed++;
    } else {
      throw new Error('Invalid parsed source');
    }
  } catch (e) {
    console.log('✗ Test 4 failed:', e.message);
    failed++;
  }

  // Test 5: Detect log level
  try {
    const errorLevel = aggregator.detectLevel('ERROR: Something went wrong');
    const warnLevel = aggregator.detectLevel('WARN: Low memory');
    const infoLevel = aggregator.detectLevel('INFO: Server started');
    const debugLevel = aggregator.detectLevel('DEBUG: Variable x = 5');
    
    if (errorLevel === 'error' && warnLevel === 'warn' && 
        infoLevel === 'info' && debugLevel === 'debug') {
      console.log('✓ Test 5 passed: Detect log levels');
      passed++;
    } else {
      throw new Error('Log level detection failed');
    }
  } catch (e) {
    console.log('✗ Test 5 failed:', e.message);
    failed++;
  }

  // Test 6: Format log entry
  try {
    const entry = aggregator.formatLogEntry('Test message', { type: 'docker', identifier: 'myapp' });
    if (entry.timestamp && entry.source === 'docker:myapp' && 
        entry.level && entry.message === 'Test message' && entry.formatted) {
      console.log('✓ Test 6 passed: Format log entry');
      passed++;
    } else {
      throw new Error('Invalid log entry format');
    }
  } catch (e) {
    console.log('✗ Test 6 failed:', e.message);
    failed++;
  }

  // Test 7: Invalid source format
  try {
    aggregator.parseSource('invalid-source');
    console.log('✗ Test 7 failed: Should have thrown error for invalid source');
    failed++;
  } catch (e) {
    console.log('✓ Test 7 passed: Invalid source throws error');
    passed++;
  }

  // Test 8: Buffer management
  try {
    aggregator.logBuffer = [];
    const entry = { timestamp: new Date().toISOString(), message: 'test' };
    aggregator.addToBuffer(entry);
    if (aggregator.logBuffer.length === 1) {
      console.log('✓ Test 8 passed: Buffer management');
      passed++;
    } else {
      throw new Error('Buffer not working correctly');
    }
  } catch (e) {
    console.log('✗ Test 8 failed:', e.message);
    failed++;
  }

  // Test 9: Highlight pattern
  try {
    const highlighted = aggregator.highlightPattern('Error occurred in module', 'Error');
    if (highlighted.includes('\x1b[1m') && highlighted.includes('Error')) {
      console.log('✓ Test 9 passed: Highlight pattern');
      passed++;
    } else {
      throw new Error('Highlight not working');
    }
  } catch (e) {
    console.log('✗ Test 9 failed:', e.message);
    failed++;
  }

  // Test 10: Escape regex
  try {
    const escaped = aggregator.escapeRegex('test[1].txt');
    if (escaped === 'test\\[1\\]\\.txt') {
      console.log('✓ Test 10 passed: Escape regex');
      passed++;
    } else {
      throw new Error('Regex escaping failed');
    }
  } catch (e) {
    console.log('✗ Test 10 failed:', e.message);
    failed++;
  }

  console.log(`\n${'='.repeat(40)}`);
  console.log(`Tests completed: ${passed} passed, ${failed} failed`);
  console.log(`${'='.repeat(40)}`);

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
