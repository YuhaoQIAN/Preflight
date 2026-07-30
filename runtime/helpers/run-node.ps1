$env:ELECTRON_RUN_AS_NODE = "1"
$node = "C:\Program Files\QoderCN\QoderCN.exe"
$project = "c:\Users\UD378ME\OneDrive - EY\Desktop\CAAIC\Preflight"
Set-Location $project
& $node "$project\web\node_modules\tsx\dist\cli.mjs" --tsconfig "$project\web\tsconfig.json" $args
