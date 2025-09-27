// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import { AggregatorV3Interface } from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

/*
1. 创建一个收款函数
2. 记录投资人并且查看
3. 在锁定期内，达到目标值，生产商可以提款
4. 在锁定期内，没有达到目标值，投资人在锁定期以后退款
*/

contract FundMe {
    mapping(address => uint256) public fundersToAmount;

    uint256 MINIMUM_VALUE = 10 * 10 ** 18; // USD

    AggregatorV3Interface internal dataFeed;

    uint256 constant TARGET = 100 * 10 ** 18;
    address public owner;

    uint256 deploymentTimestamp;
    uint256 lockTime;
    address erc20Addr;
    bool public getFundSuccess = false;


    constructor (uint256 _lockTime) {
        // sepolia测试地址
        dataFeed = AggregatorV3Interface(0x694AA1769357215DE4FAC081bf1f309aDC325306);
        owner = msg.sender;
        deploymentTimestamp = block.timestamp;
        lockTime = _lockTime;
    }


    function fund() external payable {
        require(convertEthToUsd(msg.value) >= MINIMUM_VALUE, "Send more ETH");
        require(block.timestamp < deploymentTimestamp + lockTime, "window is closed");
        fundersToAmount[msg.sender] = msg.value;

    }
    function getChainlinkDataFeedLatestAnswer() public view returns (int) {
        // prettier-ignore
        (
            /* uint80 roundId */,
            int256 answer,
            /*uint256 startedAt*/,
            /*uint256 updatedAt*/,
            /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData();
        return answer;
    }

    function convertEthToUsd(uint256 ethAmount) internal returns(uint256) {
        uint256 ethPrice = uint(getChainlinkDataFeedLatestAnswer());
        return ethAmount * ethPrice / (10 ** 8);
    }


    function transferOwnership(address newOwner) public {
        require(msg.sender == owner, "this function can only be called by owner");
        owner = newOwner;
    }

    function getFund() external windowClosed onlyOwner {
        require(convertEthToUsd(address(this).balance) >= TARGET, "Target is not reached");
        require(block.timestamp >= deploymentTimestamp + lockTime, "window is not closed");
        bool success;
        // payable(msg.sender).transfer(address(this).balance); // transfer: transfer ETH and revert
        // payable(msg.sender).send(address(this).balance); // send: transfer ETH and return bool(true/false)
        (success, ) = payable(msg.sender).call{value: address(this).balance}(""); // call: transfer ETH with data return valuee of function and bool
        require(success, "transfer tx faild");
        fundersToAmount[msg.sender] = 0;
        getFundSuccess = true; // 合约状态
    }
     /*
    退款
    */ 
    function refund() external windowClosed {
        require(convertEthToUsd(address(this).balance) < TARGET, "Target is reached");
        require(fundersToAmount[msg.sender] != 0, "there is no fund for you");

        bool success;
        (success, ) = payable(msg.sender).call{value: fundersToAmount[msg.sender]}("");
        require(success, "transfer tx failed");
        fundersToAmount[msg.sender] = 0;
    }

    function setFunderToAmount(address funder, uint256 amountToUpdate) external {
         require(msg.sender == erc20Addr, "you do not have permisson to call this function");
         fundersToAmount[funder] = amountToUpdate;
    }

    function setErc20Addr(address _erc20Addr) public onlyOwner {
        erc20Addr = _erc20Addr;
    }

    modifier windowClosed() {
        require(block.timestamp >= deploymentTimestamp + lockTime, "window is not closed");
        _;
    }
    modifier onlyOwner () {
        require(msg.sender == owner, "this function can only be called by owner");
        _;
    }
}