// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64, externalEuint64, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaMultiChainConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

contract ConfidentialToken is ZamaMultiChainConfig {
    address public owner;
    mapping (address => euint64) private balances;

    event Transfer(address indexed from, address indexed to);

    constructor(){
        owner = msg.sender;
    }

    function mint(address to, uint64 amount) external {
        require(msg.sender == owner, "not owner");

        balances[to] =  FHE.add(balances[to], amount);
        FHE.allowThis(balances[to]);
        FHE.allow(balances[to], to);

        emit Transfer(address(0), to);
    }

    function transfer(address to, externalEuint64 encAmount, bytes calldata proof) external {
        euint64 amount = FHE.fromExternal(encAmount, proof);

        ebool enough = FHE.le(amount, balances[msg.sender]);

        euint64 sent = FHE.select(enough, amount, FHE.asEuint64(0));

        balances[msg.sender] = FHE.sub(balances[msg.sender], sent);
        FHE.allowThis(balances[msg.sender]);
        FHE.allow(balances[msg.sender], msg.sender);

        balances[to] = FHE.add(balances[to], sent);
        FHE.allowThis(balances[to]);
        FHE.allow(balances[to], to);

        emit Transfer(msg.sender, to);

    }

    function balanceOf(address account) external view returns(euint64){
        return balances[account];
    }
}