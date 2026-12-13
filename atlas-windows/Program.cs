using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace VoliaAtlasWindows
{
    internal static class Program
    {

        [STAThread]
        private static int Main(string[] args)
        {
            bool smokeTest = false;
            if (args != null)
            {
                for (int i = 0; i < args.Length; i++)
                {
                    if (string.Equals(args[i], "--smoke-test", StringComparison.OrdinalIgnoreCase))
                    {
                        smokeTest = true;
                    }
                }
            }

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string wwwRoot = Path.GetFullPath(Path.Combine(baseDir, "www"));
            if (!Directory.Exists(wwwRoot))
            {
                string msg = "No se encontro la carpeta de contenido 'www' junto a la aplicacion:\n" + wwwRoot;
                if (!smokeTest)
                {
                    MessageBox.Show(msg, "Volia Labs - Atlas de Osteosintesis", MessageBoxButtons.OK, MessageBoxIcon.Error);
                }
                return 1;
            }

            Mutex mutex = null;
            if (!smokeTest)
            {
                bool createdNew;
                mutex = new Mutex(true, @"Local\VoliaAtlasOsteosintesis_SingleInstance", out createdNew);
                if (!createdNew)
                {
                    MessageBox.Show(
                        "Volia Labs · Simulador de Osteosintesis ya esta abierto en esta sesion.",
                        "Volia Labs",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information
                    );
                    return 0;
                }
            }

            LocalStaticServer server = new LocalStaticServer(wwwRoot);
            try
            {
                server.Start();
                string baseUrl = "http://127.0.0.1:" + server.Port;

                if (smokeTest)
                {
                    return RunSmokeTest(baseUrl);
                }

                LaunchDesktopWindow(baseUrl);
                return 0;
            }
            catch (Exception ex)
            {
                if (!smokeTest)
                {
                    MessageBox.Show(
                        "Error al iniciar el servidor local:\n" + ex.Message,
                        "Volia Labs",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                }
                return 1;
            }
            finally
            {
                server.Stop();
                if (mutex != null)
                {
                    try { mutex.ReleaseMutex(); } catch { }
                    mutex.Dispose();
                }
            }
        }

        private static int RunSmokeTest(string baseUrl)
        {
            string[] paths = new string[]
            {
                "/index.html",
                "/data/hecam-catalogo.json",
                "/atlas/hero-osteosintesis.webp"
            };
            using (WebClient client = new WebClient())
            {
                for (int i = 0; i < paths.Length; i++)
                {
                    byte[] data = client.DownloadData(baseUrl + paths[i]);
                    if (data == null || data.Length < 100)
                    {
                        return 1;
                    }
                }
            }
            return 0;
        }

        private static void LaunchDesktopWindow(string baseUrl)
        {
            string url = baseUrl + "/index.html";
            string browserExe = FindAppBrowser();

            if (browserExe != null)
            {
                string profileDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "VoliaLabs",
                    "AtlasOsteosintesis",
                    "Profile"
                );
                Directory.CreateDirectory(profileDir);

                string arguments = string.Format(
                    "--app=\"{0}\" --user-data-dir=\"{1}\" --no-first-run --no-default-browser-check --window-size=1366,860",
                    url,
                    profileDir
                );

                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = browserExe;
                psi.Arguments = arguments;
                psi.UseShellExecute = false;

                using (Process proc = Process.Start(psi))
                {
                    if (proc != null)
                    {
                        proc.WaitForExit();
                        return;
                    }
                }
            }

            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            Application.EnableVisualStyles();
            using (Form hold = new Form())
            {
                hold.Text = "Volia Labs · Simulador activo";
                hold.Width = 420;
                hold.Height = 160;
                hold.StartPosition = FormStartPosition.CenterScreen;
                hold.FormBorderStyle = FormBorderStyle.FixedDialog;
                hold.MaximizeBox = false;

                Label lbl = new Label();
                lbl.Text = "El simulador se abrio en tu navegador predeterminado (" + url + ").\nCierra esta ventana cuando termines para detener el servidor local.";
                lbl.Dock = DockStyle.Fill;
                lbl.Padding = new Padding(16);

                Button btn = new Button();
                btn.Text = "Cerrar servidor";
                btn.Dock = DockStyle.Bottom;
                btn.Height = 36;
                btn.Click += delegate { hold.Close(); };

                hold.Controls.Add(lbl);
                hold.Controls.Add(btn);
                Application.Run(hold);
            }
        }

        private static string FindAppBrowser()
        {
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);

            string[] candidates = new string[]
            {
                Path.Combine(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(local, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(pf, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(pf86, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(local, "Google", "Chrome", "Application", "chrome.exe")
            };

            for (int i = 0; i < candidates.Length; i++)
            {
                if (!string.IsNullOrEmpty(candidates[i]) && File.Exists(candidates[i]))
                {
                    return candidates[i];
                }
            }
            return null;
        }
    }

    internal sealed class LocalStaticServer
    {
        private readonly string _wwwRoot;
        private readonly TcpListener _listener;
        private Thread _acceptThread;
        private volatile bool _running;

        public int Port { get; private set; }

        public LocalStaticServer(string wwwRoot)
        {
            _wwwRoot = wwwRoot.EndsWith(Path.DirectorySeparatorChar.ToString())
                ? wwwRoot
                : wwwRoot + Path.DirectorySeparatorChar;
            _listener = new TcpListener(IPAddress.Loopback, 0);
        }

        public void Start()
        {
            _listener.Start();
            Port = ((IPEndPoint)_listener.LocalEndpoint).Port;
            _running = true;
            _acceptThread = new Thread(AcceptLoop);
            _acceptThread.IsBackground = true;
            _acceptThread.Start();
        }

        public void Stop()
        {
            _running = false;
            try { _listener.Stop(); } catch { }
        }

        private void AcceptLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private void HandleClient(object state)
        {
            using (TcpClient client = (TcpClient)state)
            {
                try
                {
                    client.ReceiveTimeout = 5000;
                    client.SendTimeout = 10000;
                    using (NetworkStream stream = client.GetStream())
                    using (StreamReader reader = new StreamReader(stream, Encoding.ASCII, false, 1024, true))
                    {
                        string requestLine = reader.ReadLine();
                        if (string.IsNullOrEmpty(requestLine)) return;

                        string line;
                        while (!string.IsNullOrEmpty(line = reader.ReadLine())) { }

                        string[] parts = requestLine.Split(' ');
                        if (parts.Length < 2)
                        {
                            WriteStatus(stream, 400, "Bad Request", "text/plain", Encoding.UTF8.GetBytes("Bad Request"), true);
                            return;
                        }

                        string method = parts[0].ToUpperInvariant();
                        bool isHead = method == "HEAD";
                        if (method != "GET" && !isHead)
                        {
                            WriteStatus(stream, 405, "Method Not Allowed", "text/plain", Encoding.UTF8.GetBytes("Method Not Allowed"), true);
                            return;
                        }

                        string rawTarget = parts[1];
                        int qIdx = rawTarget.IndexOf('?');
                        string rawPath = qIdx >= 0 ? rawTarget.Substring(0, qIdx) : rawTarget;
                        string reqPath = Uri.UnescapeDataString(rawPath);

                        if (string.IsNullOrEmpty(reqPath) || reqPath == "/")
                        {
                            reqPath = "/index.html";
                        }

                        string trimmed = reqPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                        if (trimmed.Contains(".."))
                        {
                            WriteStatus(stream, 403, "Forbidden", "text/plain", Encoding.UTF8.GetBytes("Forbidden"), true);
                            return;
                        }

                        string fullPath = Path.GetFullPath(Path.Combine(_wwwRoot, trimmed));
                        if (!fullPath.StartsWith(_wwwRoot, StringComparison.OrdinalIgnoreCase))
                        {
                            WriteStatus(stream, 403, "Forbidden", "text/plain", Encoding.UTF8.GetBytes("Forbidden"), true);
                            return;
                        }

                        if (!File.Exists(fullPath))
                        {
                            if (!Path.HasExtension(trimmed))
                            {
                                fullPath = Path.Combine(_wwwRoot, "index.html");
                            }
                            if (!File.Exists(fullPath))
                            {
                                WriteStatus(stream, 404, "Not Found", "text/plain", Encoding.UTF8.GetBytes("Not Found"), !isHead);
                                return;
                            }
                        }

                        string ext = Path.GetExtension(fullPath);
                        string mime;
                        if (!MimeTypes.TryGetValue(ext, out mime))
                        {
                            mime = "application/octet-stream";
                        }

                        string normReq = reqPath.ToLowerInvariant();
                        string cacheControl = (normReq.StartsWith("/assets/") || normReq.StartsWith("/fonts/") || normReq.StartsWith("/atlas/"))
                            ? "public, max-age=31536000, immutable"
                            : "no-store";

                        byte[] body = File.ReadAllBytes(fullPath);
                        WriteResponse(stream, 200, "OK", mime, cacheControl, body, !isHead);
                    }
                }
                catch
                {
                    // Ignora cierres abruptos del cliente.
                }
            }
        }

        private static void WriteStatus(NetworkStream stream, int code, string reason, string mime, byte[] body, bool sendBody)
        {
            WriteResponse(stream, code, reason, mime, "no-store", body, sendBody);
        }

        private static void WriteResponse(NetworkStream stream, int code, string reason, string mime, string cacheControl, byte[] body, bool sendBody)
        {
            string headers = string.Format(
                "HTTP/1.1 {0} {1}\r\nContent-Type: {2}\r\nContent-Length: {3}\r\nCache-Control: {4}\r\nConnection: close\r\n\r\n",
                code,
                reason,
                mime,
                body.Length,
                cacheControl
            );
            byte[] headerBytes = Encoding.ASCII.GetBytes(headers);
            stream.Write(headerBytes, 0, headerBytes.Length);
            if (sendBody && body.Length > 0)
            {
                stream.Write(body, 0, body.Length);
            }
            stream.Flush();
        }
    }

    internal static class MimeTypes
    {
        private static readonly Dictionary<string, string> Map = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".mjs", "application/javascript; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".webmanifest", "application/manifest+json; charset=utf-8" },
            { ".svg", "image/svg+xml; charset=utf-8" },
            { ".png", "image/png" },
            { ".jpg", "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".webp", "image/webp" },
            { ".woff2", "font/woff2" },
            { ".woff", "font/woff" },
            { ".ico", "image/x-icon" }
        };

        public static bool TryGetValue(string ext, out string mime)
        {
            return Map.TryGetValue(ext ?? "", out mime);
        }
    }
}
