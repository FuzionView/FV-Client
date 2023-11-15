#!/bin/bash
NODE_VERSION=$(node -p -e "require('./package.json').version")
rm -rf temp
mkdir temp
npm run build 
git clone https://github.com/FuzionView/FV-client-demo.git temp
mkdir "temp/versions/v$NODE_VERSION"
cp -r dist/. "temp/versions/v$NODE_VERSION"
cd temp 
git add -A
git commit -m "$NODE_VERSION"

## this will prompt for your username and password
git push 

# Then remove temp dir / prompt to remove temp dir 
read -p "Remove temp dir? y/n " -n 1 -r
echo    
if [[ $REPLY =~ ^[Yy]$ ]]
then
    cd .. && rm -rf temp
fi