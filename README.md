# Week6 Task Manager

Simple modular Task Manager for a front-end lab. Features:

- Add, toggle, delete tasks
- Filters: All / Active / Completed
- Persistence via localStorage
- Extensions added: inline edit (double-click), TimedTask (due/overdue), search filter with match counts

How to run

1. Serve the folder (recommended) to ensure ES modules load correctly:

```powershell
# from project root
python -m http.server 8000
# then open http://localhost:8000/
```

2. Or open `index.html` directly — some browsers block module imports from file:// URLs.

Pushing to GitHub

This repository can be pushed to your GitHub remote. See the included automation in this workspace or run the commands below to initialize and push:

```powershell
cd "d:\HTML&CSS\week6_task_manager"
git init -b main
git remote add origin https://github.com/Bhaktesh9/Week6_task-manager.git
git add .
git commit -m "Initial commit: Week6 Task Manager"
git push -u origin main
```

If git prompts for credentials, make sure you have your GitHub credentials or SSH key configured.
