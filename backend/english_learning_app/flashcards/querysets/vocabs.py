from django.db.models import Prefetch, Exists, OuterRef, Count, Q
from flashcards.querysets.bases import BaseQuerySet
from flashcards.querysets.mixins import OwnerMixin


class VocabQuerySet(BaseQuerySet, OwnerMixin):
    TRANSLATION_MODEL = 'flashcards.Translation'

    def with_defaults(self, language=None, includes=[]):
        qs = (
            self.with_owner()
                .with_owner_profile()
                .with_topic(includes=['owner'])
        )
        if 'translations' in includes:
            qs = qs.with_translations(language)
        return qs

    def with_topic(self, includes=['owner']):
        qs = self.select_related('topic')
        if 'owner' in includes:
            qs = qs.select_related('topic__created_by')
        return qs

    def with_translations(self, language):
        Translation = self.get_model(self.TRANSLATION_MODEL)
        qs = Translation.objects.by_language(language)
        return self.prefetch_related(
            Prefetch('translations', queryset=qs)
        )

    def filter_has_translation(self, language):
        Translation = self.get_model(self.TRANSLATION_MODEL)
        sub_query = Translation.objects.filter(
            vocabulary=OuterRef('pk'),
            language=language
        )
        return self.filter(Exists(sub_query))

    def search_by_keyword(self, keyword):
        return self.filter(
            Q(word__icontains=keyword)
            | Q(descriptions__icontains=keyword)
        )

    def count_vocabs(self):
        return self.values('topic') \
            .annotate(count=Count('id')) \
            .values('count')