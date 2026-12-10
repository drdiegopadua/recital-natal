# Gera videos/lista.js com todos os videos da pasta "videos", na ordem do NUMERO do nome (Video 1, Video 2 ... Video 10).
$pasta = Join-Path $PSScriptRoot 'videos'
$exts  = '.mp4', '.m4v', '.mov', '.webm'
$arqs  = Get-ChildItem -LiteralPath $pasta -File | Where-Object { $exts -contains $_.Extension.ToLower() } |
         Sort-Object @{ Expression = { $m = [regex]::Match($_.Name, '\d+'); if ($m.Success) { [int]$m.Value } else { 999999 } } }, Name
$linhas = foreach ($a in $arqs) { '  "' + ($a.Name -replace '\\', '\\' -replace '"', '\"') + '"' }
$js = "// Gerado por ATUALIZAR VIDEOS.bat - nao precisa editar`r`nwindow.VIDEOS_LISTA = [`r`n" + ($linhas -join ",`r`n") + "`r`n];`r`n"
[IO.File]::WriteAllText((Join-Path $pasta 'lista.js'), $js, (New-Object Text.UTF8Encoding $false))
Write-Host ''
Write-Host ('  Lista atualizada: ' + @($arqs).Count + ' video(s), nesta ordem:') -ForegroundColor Yellow
$i = 1; foreach ($a in $arqs) { Write-Host ('   ' + $i + '. ' + $a.Name); $i++ }
Write-Host ''
Write-Host '  Se a apresentacao estiver aberta, aperte F5 nela.' -ForegroundColor Green
Write-Host ''
