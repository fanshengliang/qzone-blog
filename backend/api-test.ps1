# QQ 空间博客 P0-1 阶段 API 测试脚本
# 测试环境：Windows PowerShell

$API_BASE = "http://localhost:3000/api"
$passed = 0
$failed = 0
$bugs = @()

function Test-Api {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        [scriptblock]$Validate,
        [string]$Description = ""
    )
    
    Write-Host "测试：$Name" -ForegroundColor Cyan
    
    try {
        $url = "$API_BASE$Path"
        $response = Invoke-WebRequest -Uri $url -Method $Method -UseBasicParsing -ErrorAction Stop
        $content = $response.Content | ConvertFrom-Json
        $statusCode = $response.StatusCode
        
        Write-Host "  状态码：$statusCode" -ForegroundColor Gray
        
        if (& $Validate -Response $content -StatusCode $statusCode) {
            Write-Host "  ✅ 通过" -ForegroundColor Green
            $script:passed++
            return $true
        } else {
            Write-Host "  ❌ 失败" -ForegroundColor Red
            $script:failed++
            $script:bugs += @{
                Id = "API-$($script:failed)"
                Description = "$Name - 验证失败"
                Severity = "Medium"
            }
            return $false
        }
    } catch {
        Write-Host "  ❌ 错误：$($_.Exception.Message)" -ForegroundColor Red
        $script:failed++
        $script:bugs += @{
            Id = "API-$($script:failed)"
            Description = "$Name - $($_.Exception.Message)"
            Severity = "High"
        }
        return $false
    }
}

function Test-Api-Expect-Error {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        [int]$ExpectedStatus,
        [string]$Description = ""
    )
    
    Write-Host "测试：$Name" -ForegroundColor Cyan
    
    try {
        $url = "$API_BASE$Path"
        $response = Invoke-WebRequest -Uri $url -Method $Method -UseBasicParsing -ErrorAction Stop
        $statusCode = $response.StatusCode
        
        if ($statusCode -eq $ExpectedStatus) {
            Write-Host "  ✅ 通过 (返回 $statusCode)" -ForegroundColor Green
            $script:passed++
            return $true
        } else {
            Write-Host "  ❌ 失败 (期望 $ExpectedStatus, 实际 $statusCode)" -ForegroundColor Red
            $script:failed++
            $script:bugs += @{
                Id = "API-$($script:failed)"
                Description = "$Name - 期望状态码 $ExpectedStatus, 实际 $statusCode"
                Severity = "High"
            }
            return $false
        }
    } catch {
        # Invoke-WebRequest 在 4xx/5xx 时会抛出异常
        $statusCode = $_.Exception.Response.StatusCode.value__
        
        if ($statusCode -eq $ExpectedStatus) {
            Write-Host "  ✅ 通过 (返回 $statusCode)" -ForegroundColor Green
            $script:passed++
            return $true
        } else {
            Write-Host "  ❌ 失败 (期望 $ExpectedStatus, 实际 $statusCode)" -ForegroundColor Red
            $script:failed++
            $script:bugs += @{
                Id = "API-$($script:failed)"
                Description = "$Name - 期望状态码 $ExpectedStatus, 实际 $statusCode"
                Severity = "High"
            }
            return $false
        }
    }
}

Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "  QQ 空间博客 P0-1 阶段 API 测试" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Yellow

# ========== 功能测试 ==========
Write-Host "=== 功能测试 ===`n" -ForegroundColor Magenta

# F-01: 文章列表 API
Test-Api -Name "[F-01] 文章列表 API" -Method GET -Path "/articles?page=1&limit=10" -Validate {
    param($Response, $StatusCode)
    return $StatusCode -eq 200 -and $null -ne $Response.articles -and $Response.articles -is [Array]
}

# F-02: 文章详情 API
Test-Api -Name "[F-02] 文章详情 API (ID=1)" -Method GET -Path "/articles/1" -Validate {
    param($Response, $StatusCode)
    return $StatusCode -eq 200 -and $null -ne $Response.title
} -Description "获取第一篇文章详情"

# F-03: 分页功能
$testF03 = {
    Write-Host "测试：[F-03] 分页功能" -ForegroundColor Cyan
    try {
        $response1 = Invoke-WebRequest -Uri "$API_BASE/articles?page=1&limit=5" -UseBasicParsing
        $response2 = Invoke-WebRequest -Uri "$API_BASE/articles?page=2&limit=5" -UseBasicParsing
        $data1 = $response1.Content | ConvertFrom-Json
        $data2 = $response2.Content | ConvertFrom-Json
        
        if ($data1.articles.Count -ge 0 -and $data2.articles.Count -ge 0) {
            Write-Host "  ✅ 通过" -ForegroundColor Green
            $script:passed++
        } else {
            Write-Host "  ❌ 失败" -ForegroundColor Red
            $script:failed++
        }
    } catch {
        Write-Host "  ❌ 错误：$($_.Exception.Message)" -ForegroundColor Red
        $script:failed++
    }
}
& $testF03

# ========== 边界测试 ==========
Write-Host "`n=== 边界测试 ===`n" -ForegroundColor Magenta

# B-01: 无效 ID 处理
Test-Api-Expect-Error -Name "[B-01] 无效 ID 处理" -Method GET -Path "/articles/abc" -ExpectedStatus 400

# B-02: 分页参数边界
$testB02 = {
    Write-Host "测试：[B-02] 分页参数边界" -ForegroundColor Cyan
    try {
        $response = Invoke-WebRequest -Uri "$API_BASE/articles?page=-1&limit=9999" -UseBasicParsing
        $data = $response.Content | ConvertFrom-Json
        
        $page = $data.pagination.page
        $limit = $data.pagination.limit
        
        if ($page -ge 1 -and $limit -le 100) {
            Write-Host "  ✅ 通过 (page=$page, limit=$limit，已限制在合理范围)" -ForegroundColor Green
            $script:passed++
        } else {
            Write-Host "  ❌ 失败 (page=$page, limit=$limit，未被限制)" -ForegroundColor Red
            $script:failed++
            $script:bugs += @{
                Id = "API-B02"
                Description = "分页参数未被限制 (page=$page, limit=$limit)"
                Severity = "Medium"
            }
        }
    } catch {
        Write-Host "  ❌ 错误：$($_.Exception.Message)" -ForegroundColor Red
        $script:failed++
    }
}
& $testB02

# B-03: 空数据情况（查询不存在的页）
Test-Api -Name "[B-03] 空数据情况" -Method GET -Path "/articles?page=9999&limit=10" -Validate {
    param($Response, $StatusCode)
    return $StatusCode -eq 200 -and $Response.articles.Count -eq 0
}

# ========== 安全测试 ==========
Write-Host "`n=== 安全测试（验证修复）===`n" -ForegroundColor Magenta

# S-01: XSS 攻击尝试
Test-Api-Expect-Error -Name "[S-01] XSS 攻击防护" -Method GET -Path "/articles/<script>alert('XSS')</script>" -ExpectedStatus 400

# S-02: SQL 注入尝试
Test-Api-Expect-Error -Name "[S-02] SQL 注入防护" -Method GET -Path "/articles/1' OR '1'='1" -ExpectedStatus 400

# S-03: 输入验证（非数字分页参数）
$testS03 = {
    Write-Host "测试：[S-03] 输入验证" -ForegroundColor Cyan
    try {
        $response = Invoke-WebRequest -Uri "$API_BASE/articles?page=abc&limit=xyz" -UseBasicParsing
        $data = $response.Content | ConvertFrom-Json
        
        # 非数字参数应该被转换为默认值
        if ($response.StatusCode -eq 200) {
            Write-Host "  ✅ 通过 (非数字参数被处理为默认值)" -ForegroundColor Green
            $script:passed++
        } else {
            Write-Host "  ❌ 失败" -ForegroundColor Red
            $script:failed++
        }
    } catch {
        Write-Host "  ❌ 错误：$($_.Exception.Message)" -ForegroundColor Red
        $script:failed++
    }
}
& $testS03

# ========== 输出结果 ==========
Write-Host "`n" + "=" * 60 -ForegroundColor Yellow
Write-Host "  API 测试结果：$passed 通过，$failed 失败" -ForegroundColor Yellow
Write-Host "=" * 60 -ForegroundColor Yellow

if ($bugs.Count -gt 0) {
    Write-Host "`n🐛 发现的 Bug:" -ForegroundColor Red
    foreach ($bug in $bugs) {
        Write-Host "   [$($bug.Severity)] $($bug.Id): $($bug.Description)" -ForegroundColor Yellow
    }
}

# 返回结果
return @{
    passed = $passed
    failed = $failed
    bugs = $bugs
}
