Param(
  [switch]$Delete
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backup = Join-Path $root 'backup_root_files'

# قوائم الملفات ذات الأسماء الغريبة كما في الجذر
$files = @(
  "'use strict';.js",
  "@tailwind base;.css",
  "const express = require('express').js",
  "const jwt = require('jsonwebtoken').js",
  "const mongoose = require('mongoose').js",
  "import React from 'react'.jsx",
  "import React, { useEffect, useState } fr.jsx",
  "import React, { useState } from 'react'.jsx",
  "import React, { useState, useEffect } fr.jsx",
  "import { defineConfig } from 'vite'.js",
  "import { io } from 'socket.js"
)

Write-Host "Root:" $root
if (-not $Delete) {
  Write-Host "سيتم نقل الملفات إلى:" $backup
} else {
  Write-Host "سيتم حذف الملفات (حذف نهائي)"
}

foreach ($f in $files) {
  $path = Join-Path $root $f
  try {
    if (Test-Path -LiteralPath $path) {
      if ($Delete) {
        Remove-Item -LiteralPath $path -Force -ErrorAction Stop
        Write-Host "حُذف:" $f
      } else {
        if (-not (Test-Path -LiteralPath $backup)) { New-Item -ItemType Directory -Path $backup | Out-Null }
        Move-Item -LiteralPath $path -Destination $backup -Force -ErrorAction Stop
        Write-Host "نُقل:" $f
      }
    } else {
      Write-Host "غير موجود:" $f
    }
  } catch {
    Write-Warning "خطأ عند معالجة '$f' — $_"
  }
}

Write-Host "انتهى."
Write-Host "ملاحظة: راجع المحتوى في" $backup "ثم احذف إذا رغبت."
