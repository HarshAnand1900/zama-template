// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Counter {
    uint256 public count;

    event Changed(address by, uint256 newCount);

    error NotEnough(uint256 current, uint256 by);

    function incrementCounter(uint256 by) external {
        count += by;

        emit Changed(msg.sender, count);
    }

    function decrementCounter(uint256 by) external {
        if(by > count){
            revert NotEnough(count, by);
        }
        count -= by;

        emit Changed(msg.sender, count);
    }
}