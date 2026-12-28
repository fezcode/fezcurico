# Has Windows itself load every pointer at every size and draw frames from it off screen.
# Checks: it loads, the frame count and speed are right, frames aren't blank, the animation moves, the hotspot is inside.
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot
. (Join-Path $repo 'tools\common.ps1')

Add-Type -TypeDefinition @'
using System;
using System.Collections.Concurrent;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
public static class PointerCheck {
  [DllImport("user32", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr LoadImageW(IntPtr i, string n, uint t, int w, int h, uint f);
  [DllImport("user32")] static extern bool DrawIconEx(IntPtr dc, int x, int y, IntPtr h, int w, int ht, uint step, IntPtr br, uint f);
  [DllImport("user32")] static extern bool DestroyCursor(IntPtr h);
  [DllImport("user32")] static extern bool GetIconInfo(IntPtr h, out ICONINFO i);
  [DllImport("gdi32")] static extern IntPtr CreateCompatibleDC(IntPtr dc);
  [DllImport("gdi32")] static extern IntPtr CreateDIBSection(IntPtr dc, ref BMI b, uint u, out IntPtr bits, IntPtr s, uint o);
  [DllImport("gdi32")] static extern IntPtr SelectObject(IntPtr dc, IntPtr o);
  [DllImport("gdi32")] static extern bool DeleteObject(IntPtr o);
  [DllImport("gdi32")] static extern bool DeleteDC(IntPtr o);
  [StructLayout(LayoutKind.Sequential)] struct ICONINFO { public bool icon; public int x, y; public IntPtr mask, color; }
  [StructLayout(LayoutKind.Sequential)] struct BMI { public int size, w, h; public short planes, bpp; public int comp, img, xp, yp, used, imp; }

  static byte[] Draw(IntPtr cur, int n, int step) {
    var b = new BMI { size = 40, w = n, h = -n, planes = 1, bpp = 32 };
    IntPtr bits, dc = CreateCompatibleDC(IntPtr.Zero), dib = CreateDIBSection(dc, ref b, 0, out bits, IntPtr.Zero, 0), old = SelectObject(dc, dib);
    var px = Enumerable.Repeat((byte)128, n * n * 4).ToArray();
    Marshal.Copy(px, 0, bits, px.Length);
    bool ok = DrawIconEx(dc, 0, 0, cur, n, n, (uint)step, IntPtr.Zero, 3);
    Marshal.Copy(bits, px, 0, px.Length);
    SelectObject(dc, old); DeleteObject(dib); DeleteDC(dc);
    return ok ? px : null;
  }
  static bool Blank(byte[] p) { int k = 0; for (int i = 0; i < p.Length; i += 4) if (p[i] != 128 || p[i + 1] != 128 || p[i + 2] != 128) k++; return k < p.Length / 4 / 20; }

  public static string[] Run(string[] files, int[] sizes) {
    var bad = new ConcurrentBag<string>();
    Parallel.ForEach(files, new ParallelOptions { MaxDegreeOfParallelism = Math.Max(1, Environment.ProcessorCount - 2) }, f => {
      var head = new byte[56]; using (var s = File.OpenRead(f)) s.Read(head, 0, 56);
      int frames = BitConverter.ToInt32(head, 24), ticks = BitConverter.ToInt32(head, 48);
      double loop = frames * ticks / 60.0;
      if (frames < 12 || loop < 1.5 || loop > 4.1) bad.Add(f + ": " + frames + " frames, loop of " + loop + " s");
      foreach (int n in sizes) {
        string at = f + " at " + n + ": ";
        IntPtr c = LoadImageW(IntPtr.Zero, f, 2, n, n, 0x10);
        if (c == IntPtr.Zero) { bad.Add(at + "did not load, error " + Marshal.GetLastWin32Error()); continue; }
        // The first frame, the last, and five in between.
        var drawn = Enumerable.Range(0, 7).Select(k => Draw(c, n, k * (frames - 1) / 6)).ToArray();
        if (drawn.Any(d => d == null)) bad.Add(at + "a frame did not draw");
        else if (drawn.Any(Blank)) bad.Add(at + "blank frame");
        else if (drawn.All(d => d.SequenceEqual(drawn[0]))) bad.Add(at + "does not move");
        ICONINFO i;
        if (!GetIconInfo(c, out i) || i.x < 0 || i.y < 0 || i.x >= n || i.y >= n) bad.Add(at + "hotspot outside the pointer");
        DeleteObject(i.mask); DeleteObject(i.color); DestroyCursor(c);
      }
    });
    return bad.OrderBy(x => x).ToArray();
  }
}
'@

$files = foreach ($p in $PackNames) { foreach ($f in $Pointers.Values) { Join-Path $repo "packs\$p\$f.ani" } }
$sizes = 32, 40, 48, 56, 64, 96, 128
$problems = [PointerCheck]::Run($files, $sizes)
if ($problems) { $problems | ForEach-Object { Write-Host "  FAIL  $_" -ForegroundColor Red }; exit 1 }
Write-Host "All passed: $($files.Count) pointers at $($sizes.Count) sizes" -ForegroundColor Green
