#!/usr/bin/perl
# Repair problems in the static copy that come from Wix (dead links, placeholder content,
# duplicate <h1>s). Safe to run more than once. Run by update.sh after convert.pl.
# usage: perl tools/post-fix.pl <site-root>
use strict; use warnings;

my $root = shift or die "usage: post-fix.pl <site-root>\n";
my $SITE = 'https://www.readingbooksinitiative.com';
my $EMAIL = 'admin@readingbooksinitiative.com';

for my $f (split /\n/, `find '$root' -name index.html -not -path '*/.git/*' -not -path '*/tools/*'`) {
  open my $fh, '<', $f or die "$f: $!"; local $/; my $h = <$fh>; close $fh;
  my $orig = $h;
  (my $rel = $f) =~ s{^\Q$root\E/?}{};
  my $depth = () = $rel =~ m{/}g;
  my $up = '../' x $depth;

  # One <h1> per page: the site name in the header is a paragraph when the page has its own <h1>.
  # Wix styles these by class, so the look does not change.
  my $h1s = () = $h =~ /<h1\b/g;
  if ($h1s > 1) {
    $h =~ s{<h1(\s+class="font_6 wixui-rich-text__text"[^>]*>\s*<a\b[^>]*>The Reading Books Initiative</a>\s*)</h1>}{<p$1</p>};
  }
  # Activities page: "Services" is a section heading under "Upcoming Events".
  $h =~ s{<h1(\s+class="font_0 wixui-rich-text__text"[^>]*>Services)</h1>}{<h2$1</h2>};

  # Wix template placeholders: social icons that point at Wix's own accounts.
  $h =~ s{<li\b[^>]*>\s*<a\b[^>]*href="https://www\.(?:facebook|twitter|instagram)\.com/wix"[^>]*>.*?</a>\s*</li>}{}gs;
  $h =~ s{<li\b[^>]*>\s*<a\b[^>]*href="https://www\.linkedin\.com/company/wix-com"[^>]*>.*?</a>\s*</li>}{}gs;

  # Images whose src holds a whole srcset ("a.jpg 1x, b.jpg 2x") are invalid: keep the first URL.
  $h =~ s{(<img\b[^>]*?\ssrc=")(\S+) \d+(?:\.\d+)?[xw],[^"]*"}{$1$2"}g;

  # Link with a stray &nbsp; in its address.
  $h =~ s{href="https://catherineproject\.org/&nbsp;"}{href="https://catherineproject.org/"}g;

  # Wix booking calendar does not exist outside Wix: send visitors to the local event pages.
  $h =~ s{href="\Q$SITE\E/booking-calendar/([\w-]+)"}{href="${up}service-page/$1/"}g;

  # Event list: the event titles were Wix "expand" toggles with no address. Link them to the event page.
  if ($h =~ /class="WFgzOI"[^>]*role="button"/) {
    my @events = $h =~ m{href="\.\./event-details/([\w-]+)/"}g;
    my %seen; @events = grep { !$seen{$_}++ } @events;
    my $i = 0;
    $h =~ s{<a class="WFgzOI" aria-expanded="false" role="button" tabindex="0">}{
      $i < @events ? '<a class="WFgzOI" href="../event-details/' . $events[$i++] . '/">' : $&
    }ge;
  }

  # Contact form: Wix sent it to its own servers. Without JS it now opens an email to the site;
  # js/site.js turns it into a tidy pre-filled email.
  $h =~ s{<form id="(comp-[\w]+)" class="([^"]*wixui-form[^"]*)">}{<form id="$1" class="$2" action="mailto:$EMAIL" method="post" enctype="text/plain">};
  $h =~ s{<textarea id="(textarea_comp-mmi967vj1)"(?![^>]*\bname=)}{<textarea name="message" id="$1"};

  next if $h eq $orig;
  open $fh, '>', $f or die; print $fh $h; close $fh;
  print "fixed $rel\n";
}
