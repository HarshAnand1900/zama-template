import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { network } from 'hardhat';

void describe('ConfidentialToken', async () => {
  const { viem, fhevm } = await network.create();
  const [owner, alice, bob] = await viem.getWalletClients();

  const ownerAddr = owner.account.address;
  const aliceAddr = alice.account.address;
  const bobAddr = bob.account.address;

  const encrypt = (contract: `0x${string}`, user: `0x${string}`, value: bigint) =>
    fhevm.helpers.encryptUint64({ value, contractAddress: contract, userAddress: user });

  const decrypt = (contract: `0x${string}`, user: `0x${string}`, handle: `0x${string}`) =>
    fhevm.helpers.decryptUint64({ euint64: handle, contractAddress: contract, userAddress: user });

  void it('Owner mints 100 to owner', async () => {
    const token = await viem.deployContract('ConfidentialToken');

    await token.write.mint([ownerAddr, 100n]);

    const handle = await token.read.balanceOf([ownerAddr]);
    const ownerBalance = await decrypt(token.address, owner.account.address, handle);

    assert.equal(ownerBalance, 100n);
  });

  void it('Owner transfers 30 to alice', async () => {
    const token = await viem.deployContract('ConfidentialToken');

    await token.write.mint([ownerAddr, 100n]);

    const encTransfer = await encrypt(token.address, ownerAddr, 30n);
    await token.write.transfer([aliceAddr, encTransfer.externalEuint64, encTransfer.inputProof]);

    const handleOwner = await token.read.balanceOf([ownerAddr]);
    const handleAlice = await token.read.balanceOf([aliceAddr]);

    const ownerBalance = await decrypt(token.address, ownerAddr, handleOwner);
    const aliceBalance = await decrypt(token.address, aliceAddr, handleAlice);

    assert.equal(ownerBalance, 70n);
    assert.equal(aliceBalance, 30n);
  });

  void it('Alice(with 30) tried to send 50 to bob', async () => {
    const token = await viem.deployContract('ConfidentialToken');

    await token.write.mint([ownerAddr, 100n]);

    const encTransfer = await encrypt(token.address, ownerAddr, 30n);
    await token.write.transfer([aliceAddr, encTransfer.externalEuint64, encTransfer.inputProof]);

    const encTransfer1 = await encrypt(token.address, aliceAddr, 50n);
    await token.write.transfer([bobAddr, encTransfer1.externalEuint64, encTransfer1.inputProof], {
      account: alice.account,
    });

    const handleOwner = await token.read.balanceOf([ownerAddr]);
    const handleAlice = await token.read.balanceOf([aliceAddr]);
    const handleBob = await token.read.balanceOf([bobAddr]);

    const ownerBalance = await decrypt(token.address, ownerAddr, handleOwner);
    const aliceBalance = await decrypt(token.address, aliceAddr, handleAlice);
    const bobBalance = await decrypt(token.address, bobAddr, handleBob);

    assert.equal(ownerBalance, 70n);
    assert.equal(aliceBalance, 30n);
    assert.equal(bobBalance, 0n);
  });

  void it('Alice balance privacy', async () => {
    const token = await viem.deployContract('ConfidentialToken');

    await token.write.mint([ownerAddr, 100n]);

    const encTransfer = await encrypt(token.address, ownerAddr, 30n);
    await token.write.transfer([aliceAddr, encTransfer.externalEuint64, encTransfer.inputProof]);

    const encTransfer1 = await encrypt(token.address, aliceAddr, 10n);
    await token.write.transfer([bobAddr, encTransfer1.externalEuint64, encTransfer1.inputProof], {
      account: alice.account,
    });

    const handleOwner = await token.read.balanceOf([ownerAddr]);
    const handleAlice = await token.read.balanceOf([aliceAddr]);
    const handleBob = await token.read.balanceOf([bobAddr]);

    const ownerBalance = await decrypt(token.address, ownerAddr, handleOwner);
    const aliceBalance = await decrypt(token.address, aliceAddr, handleAlice);
    const bobBalance = await decrypt(token.address, bobAddr, handleBob);

    assert.equal(ownerBalance, 70n);
    assert.equal(aliceBalance, 20n);
    assert.equal(bobBalance, 10n);

    await assert.rejects(decrypt(token.address, bobAddr, handleAlice));
  });

  void it('Alice calls mint', async () => {
    const token = await viem.deployContract('ConfidentialToken');

    await assert.rejects(token.write.mint([aliceAddr, 100n], { account: alice.account }));
  });
});
