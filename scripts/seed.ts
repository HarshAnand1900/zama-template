import { network } from 'hardhat';
import { read, readFileSync } from 'node:fs';

const { viem, fhevm } = await network.create();
const publicClient = await viem.getPublicClient();
const [owner, alice, bob] = await viem.getWalletClients();

const ownerAddr = owner.account.address;
const aliceAddr = alice.account.address;
const bobAddr = bob.account.address;

const encrypt = (contract: `0x${string}`, user: `0x${string}`, value: bigint) =>
  fhevm.helpers.encryptUint64({ value, contractAddress: contract, userAddress: user });

const decrypt = (contract: `0x${string}`, user: `0x${string}`, handle: `0x${string}`) =>
  fhevm.helpers.decryptUint64({ euint64: handle, contractAddress: contract, userAddress: user });

const deployed = JSON.parse(readFileSync('ignition/deployments/chain-31337/deployed_addresses.json', 'utf8'));
const address = deployed['ConfidentialTokenModule#ConfidentialToken'];

const token = await viem.getContractAt('ConfidentialToken', address);

const hash = await token.write.mint([ownerAddr, 1000n]);
await publicClient.waitForTransactionReceipt({ hash });
console.log('mint', hash);

const enc1 = await encrypt(token.address, ownerAddr, 150n);
const hash1 = await token.write.transfer([aliceAddr, enc1.externalEuint64, enc1.inputProof]);
await publicClient.waitForTransactionReceipt({ hash: hash1 });
console.log('transfer owner -> alice', hash1);

const enc2 = await encrypt(token.address, ownerAddr, 100n);
const hash2 = await token.write.transfer([bobAddr, enc2.externalEuint64, enc2.inputProof]);
await publicClient.waitForTransactionReceipt({ hash: hash2 });
console.log('transfer owner -> bob', hash2);

const enc3 = await encrypt(token.address, aliceAddr, 50n);
const hash3 = await token.write.transfer([bobAddr, enc3.externalEuint64, enc3.inputProof], { account: alice.account });
await publicClient.waitForTransactionReceipt({ hash: hash3 });
console.log('transfer alice -> bob', hash3);

const handleOwner = await token.read.balanceOf([ownerAddr]);
const handleAlice = await token.read.balanceOf([aliceAddr]);
const handleBob = await token.read.balanceOf([bobAddr]);

const ownerBalance = await decrypt(token.address, ownerAddr, handleOwner);
const aliceBalance = await decrypt(token.address, aliceAddr, handleAlice);
const bobBalance = await decrypt(token.address, bobAddr, handleBob);

console.log('Owner Balance:', ownerBalance);
console.log('Alice Balance:', aliceBalance);
console.log('BoB   Balnce:', bobBalance);
