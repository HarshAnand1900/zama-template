import { buildModule } from '@nomicfoundation/hardhat-ignition/modules';

export default buildModule('ConfidentialTokenModule', (m) => {
  const fheToken = m.contract('ConfidentialToken');

  return { fheToken };
});
