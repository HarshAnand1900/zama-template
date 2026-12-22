import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {network} from 'hardhat';




void describe('FHECounter', async () => {
    const {viem, fhevm} =  await network.create();
    const [owner, alice] = await viem.getWalletClients();
    
    const encrypt = (contractAddress: `0x${string}`, value: number) =>
        fhevm.helpers.encryptUint32({value, contractAddress, userAddress: owner.account.address});

    void it ('start with 5 then 3 , should give 8', async () => {
        const counter = await viem.deployContract('FHECounter');

        const a = await encrypt(counter.address, 5);
        await counter.write.incrementCounter([a.externalEuint32, a.inputProof]);

        const b = await encrypt(counter.address, 3);
        await counter.write.incrementCounter([b.externalEuint32, b.inputProof]);

        const handle = await counter.read.getCount();
        const clear = await fhevm.helpers.decryptUint32({
            euint32: handle,
            contractAddress: counter.address,
            userAddress: owner.account.address
        });

        assert.equal(clear, 8);
    });

    void it ('decrement too much changes nothing', async () => {
      const counter = await viem.deployContract('FHECounter');

      const a = await encrypt(counter.address, 6);
      await counter.write.incrementCounter([a.externalEuint32, a.inputProof]);

      const b = await encrypt(counter.address, 10);
      await counter.write.decrementCounter([b.externalEuint32, b.inputProof]);

      const handle = await counter.read.getCount();
      const clear = await fhevm.helpers.decryptUint32({
        euint32: handle,
        contractAddress: counter.address,
        userAddress: owner.account.address
      });

      assert.equal(clear, 6);
    });

    void it ('normal decrement', async () => {
        const counter = await viem.deployContract('FHECounter');

        const a = await encrypt(counter.address, 10);
        await counter.write.incrementCounter([a.externalEuint32, a.inputProof]);

        const b = await encrypt(counter.address, 2);
        await counter.write.decrementCounter([b.externalEuint32, b.inputProof]);
        
        const c = await encrypt(counter.address, 3);
        await counter.write.decrementCounter([c.externalEuint32, c.inputProof]);

        const handle = await counter.read.getCount();
        const clear = await fhevm.helpers.decryptUint32({
            euint32: handle,
            contractAddress: counter.address,
            userAddress: owner.account.address
        });

        assert.equal(clear, 5);
    });

    void it('strangers cant decrypt', async () => {
        const counter = await viem.deployContract('FHECounter');

        const a = await encrypt(counter.address, 10);
        await counter.write.incrementCounter([a.externalEuint32, a.inputProof]);

        const handle = await counter.read.getCount();

       const clear = await fhevm.helpers.decryptUint32({
        euint32: handle,
        contractAddress: counter.address,
        userAddress: owner.account.address
       });

       assert.equal(clear, 10);

        await assert.rejects(
            fhevm.helpers.decryptUint32({
                euint32: handle,
                contractAddress: counter.address,
                userAddress: alice.account.address,
            })
        );

    });

    
});