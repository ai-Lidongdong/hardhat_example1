const {task} =require("hardhat/config")
task("deploy-fundme", "deploy and verify fundme contract").setAction(async(taskArgs, hre) => {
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
})
async function verifyFundMe(fundMeAddr, args) {
    await hre.run("verify:verify", {
        address: fundMeAddr,
        constructorArguments: args,
    });
}
module.exports