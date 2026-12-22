// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaMultiChainConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

contract FHECounter is ZamaMultiChainConfig {
    euint32 private count;

    event Changed(address by);

    function incrementCounter(externalEuint32 by, bytes calldata proof)external{
       euint32 amount = FHE.fromExternal(by, proof);

       count = FHE.add(count, amount);

       FHE.allowThis(count);
       FHE.allow(count, msg.sender);

       emit Changed(msg.sender);
    }

    function decrementCounter(externalEuint32 by, bytes calldata proof) external {
        euint32 amount = FHE.fromExternal(by, proof);

       ebool enough = FHE.le(amount, count);

       count = FHE.select(enough, FHE.sub(count, amount), count);

       FHE.allowThis(count);
       FHE.allow(count, msg.sender);
       
      emit Changed(msg.sender);
    }

    function getCount() external view returns(euint32) {
        return count;
    }
}
