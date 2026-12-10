<x-mail::message>
# {{ $title }}

{{ $body }}

@if ($actionUrl)
<x-mail::button :url="$actionUrl">
{{ $actionLabel ?? ($lang === 'fr' ? 'Ouvrir la plateforme' : 'Open the platform') }}
</x-mail::button>
@endif

{{ $lang === 'fr' ? 'Cordialement,' : 'Regards,' }}<br>
{{ config('app.name') }}
</x-mail::message>
