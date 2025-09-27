const { task } = require("hardhat/config");

task("interact-fundme", "interact with fundme contract")
.addParam("addr", "fundme contract address")
.setAction(async(taskArgs, hre) =>{
    const fundMeFactory = await ethers.getContractFactory("FundMe")
    const fundMe = fundMeFactory.attach(taskArgs.addr);
    // init 2 account
    const [account1, account2] = await ethers.getSigners();

    // fund contract and first contract
    const fundTx = await fundMe.fund({value: ethers.parseEther("0.1")});
    await fundTx.wait();

    // check balance of contract
    const balanceOfContract = await ethers.provider.getBalance(fundMe.target);
    console.log(`the balance of contract is ${balanceOfContract}`);

    // fund contract with second account
    const fundTxWithSecondAccount = await fundMe.connect(account2).fund({ value: ethers.parseEther("0.1")});
    await fundTxWithSecondAccount.wait();



    // check balance of contract
    const fundTxWithSecondAccountFund = await ethers.provider.getBalance(fundMe.target);
    console.log(`the balance of contract is ${fundTxWithSecondAccountFund}`);

    // check mapping fundersToAmount
    const firstAccountbalanceInFundMe = await fundMe.fundersToAmount(account1.address)
    const secondAccountbalanceInFundMe = await fundMe.fundersToAmount(account2.address)
    console.log(`Balance of first account ${account1.address} is ${firstAccountbalanceInFundMe}`)
    console.log(`Balance of second account ${account2.address} is ${secondAccountbalanceInFundMe}`)
})

module.exports = {};


// 指令：npx hardhat interact-fundme --addr <contract_address>