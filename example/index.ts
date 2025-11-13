import { sleep, HollyPoller } from '../dist/cjs/index';

// ============ sleep 使用示例 ============
async function sleepExample() {
  console.log('开始等待...');
  await sleep(2000);
  console.log('等待 2000ms 完成');
}

// ============ HollyPoller 使用示例 ============

// 示例1: 短轮询 - 检查任务状态直到成功
async function shortPollingExample() {
  console.log('\n===== 短轮询示例 =====');
  
  const poller = new HollyPoller({
    task: async () => {
      // 模拟 API 请求
      const response = await fetch('https://jsonplaceholder.typicode.com/posts/1');
      return response.json();
    },
    maxRetries: 5,
    interval: 1000,
  });

  const result = await poller.startPolling();
  console.log('短轮询结果:', result);
}

// 示例2: 长轮询 - 持续监听直到满足条件
async function longPollingExample() {
  console.log('\n===== 长轮询示例 =====');
  
  let count = 0;
  
  const poller = new HollyPoller({
    task: async () => {
      count++;
      console.log(`执行第 ${count} 次任务`);
      
      // 模拟 API 请求
      return {
        status: count >= 3 ? 'completed' : 'pending',
        count
      };
    },
    maxRetries: 10,
    interval: 1000,
    shouldStop: (result) => {
      // 当状态为 completed 时停止轮询
      return result.status === 'completed';
    },
    onSuccess: (result) => {
      console.log('任务执行成功:', result);
    },
    onError: (error) => {
      console.error('任务执行失败:', error);
    }
  });

  const result = await poller.startLongPolling();
  console.log('长轮询最终结果:', result);
}

// 示例3: 检查订单状态
async function checkOrderStatus() {
  console.log('\n===== 订单状态检查示例 =====');
  
  const poller = new HollyPoller({
    task: async () => {
      // 模拟获取订单状态
      const random = Math.random();
      return {
        orderId: '12345',
        status: random > 0.7 ? 'paid' : 'pending',
        timestamp: new Date().toISOString()
      };
    },
    maxRetries: 20,
    interval: 2000,
    shouldStop: (result) => {
      return result.status === 'paid';
    },
    onSuccess: (result) => {
      console.log(`订单状态更新: ${result.status} - ${result.timestamp}`);
    },
    onError: (error) => {
      console.error('获取订单状态失败:', error.message);
    }
  });

  const finalResult = await poller.startLongPolling();
  
  if (finalResult && finalResult.status === 'paid') {
    console.log('✅ 订单支付成功!');
  } else {
    console.log('❌ 订单支付超时或失败');
  }
}

// 示例4: 手动停止轮询
async function manualStopExample() {
  console.log('\n===== 手动停止轮询示例 =====');
  
  const poller = new HollyPoller({
    task: async () => {
      console.log('执行任务...');
      return { data: 'some data' };
    },
    maxRetries: 100,
    interval: 500,
    shouldStop: () => false, // 永不自动停止
    onSuccess: (result) => {
      console.log('任务执行:', result);
    }
  });

  // 启动长轮询
  const promise = poller.startLongPolling();

  // 3秒后手动停止
  setTimeout(() => {
    console.log('手动停止轮询');
    poller.stop();
  }, 3000);

  await promise;
  console.log('轮询已停止');
}

// 运行所有示例
async function runAllExamples() {
  await sleepExample();
  await shortPollingExample();
  await longPollingExample();
  await checkOrderStatus();
  await manualStopExample();
}

runAllExamples();