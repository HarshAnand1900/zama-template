import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { network } from 'hardhat';


void describe('Counter', async () => {
  const { viem } = await network.create();
  const  [_owner, alice] = await viem.getWalletClients();

  void it('starts at 0', async () => {
    const counter = await viem.deployContract('Counter');
    assert.equal(await counter.read.count(), 0n)
  });

  void it ('incremented by 5', async () => {
        const counter = await viem.deployContract('Counter');

        await counter.write.incrementCounter([5n]);
        await counter.write.incrementCounter([3n]);

        assert.equal(await counter.read.count(), 8n);
    });

    void it ('decrement below 0 reverts', async () => {
          const counter = await viem.deployContract("Counter");

          await assert.rejects(counter.write.decrementCounter([1n]));
    });

    void it ('alice increments', async () => {
        const counter = await viem.deployContract('Counter');

        await counter.write.incrementCounter([2n], {account: alice.account});

        assert.equal( await counter.read.count(), 2n);
    });
});
