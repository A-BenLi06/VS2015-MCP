$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '../..')
$logoPath = Join-Path $repoRoot 'assets/logo.png'
$publicDir = Join-Path $repoRoot 'website/public'
$null = [IO.Directory]::CreateDirectory($publicDir)

function New-OgCard {
    param(
        [string]$OutputPath,
        [string]$Eyebrow,
        [string]$Title,
        [string]$Subtitle,
        [string]$FooterTag,
        [string]$TitleFontName = 'Segoe UI',
        [string]$BodyFontName = 'Segoe UI'
    )

    $width = 1200
    $height = 630
    $bmp = [System.Drawing.Bitmap]::new($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

        $bgBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 22, 24, 29))
        $g.FillRectangle($bgBrush, 0, 0, $width, $height)
        $bgBrush.Dispose()

        $purple = [System.Drawing.Color]::FromArgb(255, 104, 33, 122)
        $lightPurple = [System.Drawing.Color]::FromArgb(255, 214, 135, 233)
        $cardBg = [System.Drawing.Color]::FromArgb(255, 32, 35, 42)
        $borderColor = [System.Drawing.Color]::FromArgb(255, 65, 69, 82)
        $inkWhite = [System.Drawing.Color]::FromArgb(255, 245, 246, 248)
        $inkMuted = [System.Drawing.Color]::FromArgb(255, 196, 200, 210)

        $accentBrush = [System.Drawing.SolidBrush]::new($purple)
        $g.FillRectangle($accentBrush, 0, 0, 22, $height)
        $g.FillRectangle($accentBrush, 22, 0, $width - 22, 10)
        $accentBrush.Dispose()

        $tileBrush = [System.Drawing.SolidBrush]::new($cardBg)
        $tilePen = [System.Drawing.Pen]::new($borderColor, 2)
        $g.FillRectangle($tileBrush, 72, 74, 1056, 482)
        $g.DrawRectangle($tilePen, 72, 74, 1056, 482)
        $tileBrush.Dispose()
        $tilePen.Dispose()

        $logoImg = [System.Drawing.Image]::FromFile($logoPath)
        try {
            $g.DrawImage($logoImg, 120, 122, 118, 118)
        } finally {
            $logoImg.Dispose()
        }

        $eyebrowFont = [System.Drawing.Font]::new($BodyFontName, 20, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
        $titleFont = [System.Drawing.Font]::new($TitleFontName, 50, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
        $subFont = [System.Drawing.Font]::new($BodyFontName, 26, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
        $footerFont = [System.Drawing.Font]::new('Consolas', 22, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

        $eyebrowBrush = [System.Drawing.SolidBrush]::new($lightPurple)
        $whiteBrush = [System.Drawing.SolidBrush]::new($inkWhite)
        $mutedBrush = [System.Drawing.SolidBrush]::new($inkMuted)

        $g.DrawString($Eyebrow, $eyebrowFont, $eyebrowBrush, [System.Drawing.RectangleF]::new(268, 130, 820, 42))
        $g.DrawString($Title, $titleFont, $whiteBrush, [System.Drawing.RectangleF]::new(266, 174, 830, 140))
        $g.DrawString($Subtitle, $subFont, $mutedBrush, [System.Drawing.RectangleF]::new(120, 340, 960, 120))

        $pillBrush = [System.Drawing.SolidBrush]::new($purple)
        $g.FillRectangle($pillBrush, 120, 470, 960, 2)
        $pillBrush.Dispose()

        $g.DrawString($FooterTag, $footerFont, $eyebrowBrush, [System.Drawing.RectangleF]::new(120, 492, 960, 40))

        $eyebrowFont.Dispose()
        $titleFont.Dispose()
        $subFont.Dispose()
        $footerFont.Dispose()
        $eyebrowBrush.Dispose()
        $whiteBrush.Dispose()
        $mutedBrush.Dispose()

        $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $g.Dispose()
        $bmp.Dispose()
    }
}

New-OgCard `
    -OutputPath (Join-Path $publicDir 'og-image.png') `
    -Eyebrow 'MODEL CONTEXT PROTOCOL · LEGACY WINDOWS AUTOMATION' `
    -Title "Visual Studio 2015 MCP Server" `
    -Subtitle "MSBuild 14 · EnvDTE IDE · UWP & Windows Phone Emulators`nCDB & PerfView Diagnostics · 94 MCP Tools" `
    -FooterTag 'https://vs2015mcp.benli06.site/en/   ·   MIT Open Source' `
    -TitleFontName 'Segoe UI' `
    -BodyFontName 'Segoe UI'

New-OgCard `
    -OutputPath (Join-Path $publicDir 'og-image-zh.png') `
    -Eyebrow 'MODEL CONTEXT PROTOCOL · VISUAL STUDIO 2015' `
    -Title "VS2015 MCP · 本地自动化服务" `
    -Subtitle "MSBuild 14 构建诊断 · EnvDTE IDE 自动化`nWindows Phone 8.1 / 10M 模拟器 · PerfView ETL" `
    -FooterTag 'https://vs2015mcp.benli06.site/   ·   94 项 MCP 工具 · MIT 开源' `
    -TitleFontName 'Microsoft YaHei UI' `
    -BodyFontName 'Microsoft YaHei UI'

Write-Output 'Generated og-image.png and og-image-zh.png'
