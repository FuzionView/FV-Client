#!/bin/bash

# Before beginning, increment the version number in package.json

NODE_VERSION=$(node -p -e "require('./package.json').version")
rm -rf temp
mkdir temp
npm run build 
git clone https://github.com/FuzionView/FV-client-demo.git temp
# remove dir if it already exists, like if we're re-doing the deploy to make changes
rm -rf "temp/versions/v$NODE_VERSION"
mkdir "temp/versions/v$NODE_VERSION"
cp -r dist/. "temp/versions/v$NODE_VERSION"

# update index.html file with new version
node scripts/updateVersionList.js --version "$NODE_VERSION" 

read -p "Make changes if necessary, press enter to continue"

# Get ready to commit 
cd temp 
git add -A
git commit -m "v$NODE_VERSION"

# this will prompt for your username and password
git push 

# Then remove temp dir / prompt to remove temp dir 
read -p "Remove temp dir? y/n " -n 1 -r
echo    
if [[ $REPLY =~ ^[Yy]$ ]]
then
    cd .. && rm -rf temp
fi