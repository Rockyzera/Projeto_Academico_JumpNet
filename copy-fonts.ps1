$dest = "dist\assets\node_modules\@expo\vector-icons\build\vendor\react-native-vector-icons\Fonts"
New-Item -ItemType Directory -Force -Path $dest

Copy-Item "node_modules\@expo\vector-icons\build\vendor\react-native-vector-icons\Fonts\Ionicons.ttf" -Destination "$dest\Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf"
Copy-Item "node_modules\@expo\vector-icons\build\vendor\react-native-vector-icons\Fonts\MaterialCommunityIcons.ttf" -Destination "$dest\MaterialCommunityIcons.6e435534bd35da5fef04168860a9b8fa.ttf"

Write-Host "Fontes copiadas com sucesso!"
