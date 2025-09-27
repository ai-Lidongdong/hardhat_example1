
// import ether.js
// create main function
// excute the main function
const { ethers } = require("hardhat"); 

 
async function main() {
    // create factory
    const funMeFactory = await ethers.getContractFactory("FundMe");
    console.log("contract is deploying...");
    // deploy contract from factory
    const fundMe = await funMeFactory.deploy(300);
    await fundMe.waitForDeployment();
    console.log(`contract has been deployed successfully, contract address is  ${fundMe.target}`);

    if(hre.network.config.chainId == 11155111 && process.env.ETHERSCAN_API_KEY){ 
        await fundMe.deploymentTransaction().wait(5);
        console.log("waiting for 5 confirmations");
        await verifyFundMe(fundMe.target, [10]); 
        console.log("contract has been verified successfully");
    } else {
        console.log("verification is skipped");
    }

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
}

async function verifyFundMe(fundMeAddr, args) {
    await hre.run("verify:verify", {
        address: fundMeAddr,
        constructorArguments: args,
    });
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});

// 部署指令：npx hardhat run scripts/deployFundMe.ts