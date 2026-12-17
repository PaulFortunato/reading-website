#!/usr/bin/perl
# Convert headless-Chrome DOM dumps of a Wix site into a self-contained static site.
# usage: convert.pl <dumpdir> <outdir>
use strict; use warnings;
use Digest::MD5 qw(md5_hex);
use File::Path qw(make_path);

my ($dump, $out) = @ARGV;
my $SITE = 'https://www.readingbooksinitiative.com';
my %pages = (   # dump file => site path
  'home' => '',
  map { my $p = $_; (my $f = $p) =~ tr{/}{_}; ($f => $p) } qw(
    book-online donation-thank-you-page blog event-list about-us copy-of-activities
    about-5 contact-8 service-page/fri-oct-10-recite-discuss-a-poem
    service-page/sat-nov-8-a-theatrical-reading event-details/a-theatrical-reading-a-dinner
    event-details/a-chance-to-recite-discuss-a-poem));
my %local = map { $_ => 1 } values %pages;

make_path("$out/assets", "$out/css", "$out/js");
my %cache;   # url => "assets/xxx.ext"
my $ASSET_RE = qr{https://(?:static\.wixstatic\.com|static\.parastorage\.com|siteassets\.parastorage\.com)[^"'\s()<>\\]*};

sub unent { my $s = shift; $s =~ s/&amp;/&/g; $s =~ s/&quot;/"/g; $s }

sub fetch {   # download url once, return path relative to site root
  my ($url) = @_;
  $url = unent($url);
  return $cache{$url} if exists $cache{$url};
  my $dl = $url;
  $dl =~ s/enc_avif,quality_auto/enc_auto/g;   # get plain jpg/png instead of avif
  my $tmp = "$out/assets/.tmp";
  my $ct = `curl -gsL --compressed -A 'Mozilla/5.0' -o '$tmp' -w '%{content_type}|%{http_code}' '$dl'`;
  my ($type, $code) = split /\|/, $ct;
  if ($code ne '200') { warn "FAIL $code $url\n"; unlink $tmp; return $cache{$url} = undef; }
  my %ext = ('image/jpeg'=>'jpg','image/png'=>'png','image/gif'=>'gif','image/webp'=>'webp',
    'image/avif'=>'avif','image/svg+xml'=>'svg','text/css'=>'css','font/woff2'=>'woff2',
    'font/woff'=>'woff','application/font-woff'=>'woff','font/ttf'=>'ttf',
    'image/x-icon'=>'ico','image/vnd.microsoft.icon'=>'ico');
  my ($mime) = split /;/, ($type // '');
  my $e = $ext{$mime // ''};
  unless ($e) { ($e) = $url =~ m{\.(\w{2,5})(?:[?#]|$)}; $e ||= 'bin'; }
  my $name = ($e eq "css" ? "css/" : "assets/") . substr(md5_hex($url), 0, 12) . ".$e";
  $cache{$url} = $name;
  if ($e eq 'css') {   # localise everything the stylesheet references
    open my $fh, '<', $tmp or die; local $/; my $css = <$fh>; close $fh;
    $css = fix_css($css, $url);
    open $fh, '>', "$out/$name" or die; print $fh $css; close $fh; unlink $tmp;
  } else { rename $tmp, "$out/$name"; }
  return $name;
}

sub fix_css {   # css files live in css/, everything else in assets/
  my ($css, $base) = @_;
  $css =~ s{url\(\s*(['"]?)(//|https?://)([^'")]+)\1\s*\)}{
    my $u = ($2 eq '//' ? 'https://' : $2) . $3;
    my $p = $u =~ /parastorage|wixstatic/ ? fetch($u) : undef;
    $p ? 'url("' . ($p =~ m{^css/} ? substr($p, 4) : "../$p") . '")' : "url($1$2$3$1)" }ge;
  return $css;
}

for my $f (sort keys %pages) {
  my $path = $pages{$f};
  my $depth = $path eq '' ? 0 : scalar(split m{/}, $path);
  my $up = '../' x $depth;
  open my $fh, '<', "$dump/$f.html" or die "$f: $!"; local $/; my $h = <$fh>; close $fh;

  # strip Wix runtime: scripts (keep structured data), preloads, telemetry
  $h =~ s{<script\b(?![^>]*application/ld\+json)[^>]*>.*?</script>}{}gis;
  $h =~ s{<link\b[^>]*rel="(?:preload|prefetch|modulepreload|preconnect|dns-prefetch)"[^>]*>}{}gi;
  $h =~ s{<link\b[^>]*rel="(?:preload|prefetch|modulepreload|preconnect|dns-prefetch)"[^>]*>}{}gi;
  $h =~ s{<noscript\b.*?</noscript>}{}gis;
  # JS is gone, so mark the body as "loaded" so Wix CSS doesn't keep things hidden
  $h =~ s{<body\b(?![^>]*data-js-loaded)}{<body data-js-loaded="true"}i;

  # PayPal donate button: Wix builds this form in JS; use PayPal's plain HTML form instead
  $h =~ s{(<img alt="Donate with PayPal") class="(\w+)" role="button" (src="[^"]+") tabindex="0" data-testid="submit-image">}{<form action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank" class="paypal-donate"><input type="hidden" name="cmd" value="_donations"><input type="hidden" name="business" value="admin\@readingbooksinitiative.com"><input type="hidden" name="item_name" value="Reading Books Sanctuary"><input type="hidden" name="item_number" value="33-2443816"><input type="hidden" name="currency_code" value="USD"><input type="image" alt="Donate with PayPal" class="$2" $3 name="submit"></form>}g;

  # internal links -> relative static paths
  $h =~ s{(<a\b[^>]*?href=")\Q$SITE\E(/[^"#?]*)?([#?][^"]*)?"}{
    my ($pre, $p, $q) = ($1, $2 // '', $3 // ''); $p =~ s{^/|/$}{}g;
    $local{$p} ? $pre . ($p eq '' ? ($up || './') : "$up$p/") . ($q =~ /^#/ ? $q : '') . '"'
               : "$pre$SITE/$p$q\"" }ge;

  # all Wix-hosted assets -> local files
  $h =~ s{($ASSET_RE)}{ my $p = fetch($1); $p ? "$up$p" : $1 }ge;

  # phones: show the fixed 980px desktop layout zoomed to fit instead of cut off
  $h =~ s{<meta name="viewport" content="[^"]*"}{<meta name="viewport" content="width=980"}i;
  # static helpers: fixes stylesheet + small script (menus, animations)
  $h =~ s{</head>}{<link rel="stylesheet" href="${up}css/static-fixes.css"><script src="${up}js/site.js"></script></head>}i;
  my $dir = $path eq '' ? $out : "$out/$path";
  make_path($dir);
  open $fh, '>', "$dir/index.html" or die; print $fh $h; close $fh;
  printf "%-50s %8d bytes\n", ($path || '/'), length $h;
}
system("cp", "site.js", "$out/js/site.js");
system("cp", "static-fixes.css", "$out/css/static-fixes.css");
printf "%d assets\n", scalar grep { defined } values %cache;
