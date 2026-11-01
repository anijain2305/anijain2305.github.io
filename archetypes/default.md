---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
description: ""
date: {{ .Date }}
lastmod: {{ .Date }}
draft: true
slug: "{{ .File.ContentBaseName }}"
params:
  errata: []
---
