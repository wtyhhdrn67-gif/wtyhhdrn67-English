# 背单词软件 - 部署说明

## 本地运行

直接使用浏览器打开 `index.html` 文件即可运行。

## 互联网部署

### 方法一：使用 GitHub Pages（推荐）

1. **创建 GitHub 仓库**
   - 登录 GitHub，创建一个新的 public 仓库
   - 将以下文件上传到仓库：
     - `index.html`
     - `style.css`
     - `app.js`
     - `words.js`

2. **启用 GitHub Pages**
   - 进入仓库的 Settings 页面
   - 找到 GitHub Pages 选项
   - Source 选择 `main` 分支和 `/root` 目录
   - 点击 Save

3. **访问应用**
   - 等待几分钟后，访问 `https://<your-username>.github.io/<repo-name>/`

### 方法二：使用 Vercel

1. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **部署**
   ```bash
   cd e:\我的软件
   vercel
   ```

3. **访问应用**
   - 按照提示完成部署后，会获得一个 URL

### 方法三：使用 Netlify

1. **访问 Netlify**
   - 打开 https://www.netlify.com/
   - 使用 GitHub 账号登录

2. **部署项目**
   - 点击 "New site from Git"
   - 选择你的 GitHub 仓库
   - 设置 Build command 为空
   - 设置 Publish directory 为 `/`
   - 点击 "Deploy site"

### 方法四：使用自己的服务器

1. **上传文件到服务器**
   - 使用 FTP 或 SCP 将文件上传到服务器
   - 放置在网站根目录或子目录

2. **配置 Web 服务器**
   - **Nginx** 配置示例：
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       root /path/to/your/files;
       index index.html;
       
       location / {
           try_files $uri $uri/ =404;
       }
   }
   ```

   - **Apache** 配置示例：
   ```apache
   <VirtualHost *:80>
       ServerName your-domain.com
       DocumentRoot /path/to/your/files
       DirectoryIndex index.html
   </VirtualHost>
   ```

## 数据同步说明

由于本应用使用浏览器 localStorage 存储数据，不同设备之间的数据不会自动同步。如果需要在多设备间同步数据，可以：

1. 使用同一个浏览器账号登录（如 Chrome 同步）
2. 手动导出/导入数据（在浏览器开发者工具中操作）
3. 使用支持同步的浏览器扩展

## 注意事项

- 本应用使用 Web Speech API 进行语音合成，需要浏览器支持
- 建议使用 Chrome、Edge 或 Safari 浏览器
- 首次使用时需要允许浏览器访问麦克风（虽然本应用不需要麦克风权限）