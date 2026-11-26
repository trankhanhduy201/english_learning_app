from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound
from rest_framework.response import Response

from shared.views.bases import BaseGenericAPIView, BaseModelViewSet
from shared.views.mixins import BulkDestroyModelMixin, OwnerListModelMixin
from flashcards.serializers.topics import (
	RetrieveTopicSerializer,
	CreateTopicSerializer,
	UpdateTopicSerializer
)
from flashcards.serializers.vocabularies import (
	RetrieveVocabularySerializer,
	CreateVocabularySerializer,
	UpdateVocabularySerializer,
	CreateImportVocabulariesSerializer
)
from flashcards.serializers.requests import (
	RequestImportVocabulariesSerializer
)
from flashcards.views.paginations import CustomPageNumberPagination
from flashcards.models import Topic, Vocabulary
from flashcards.filters import VocabularyFilter, TopicFilter
from flashcards.utilities.tasks import generate_vocab_audio_async
from flashcards.services.vocabularies import vocabulary_import_service
from flashcards.permissions import (
	CanBulkDeleteVocab, 
	CanBulkDeleteTopic, 
	IsAccessable
)

User = get_user_model()


class TopicScopedViewMixin:
	topic_pk = 'topic_pk'
	topic_queryset = Topic.objects.all()

	def get_topic_pk(self):
		topic_pk = self.kwargs.get(self.topic_pk)
		if topic_pk is not None:
			return topic_pk
		raise NotFound('There is no topic pk')

	def get_topic_queryset(self):
		return (
			self.topic_queryset
				.with_owner()
				.with_owner_profile()
		)

	def get_topic_object(self):
		topic = get_object_or_404(
			self.get_topic_queryset(),
			pk=self.get_topic_pk(),
		)
		self.check_object_permissions(self.request, topic)
		return topic


class TopicViewSet(OwnerListModelMixin, BaseModelViewSet, BulkDestroyModelMixin):
	queryset = Topic.objects.all()
	serializer_class = RetrieveTopicSerializer
	create_serializer_class = CreateTopicSerializer
	update_serializer_class = UpdateTopicSerializer
	filterset_class = TopicFilter
	pagination_class = CustomPageNumberPagination
	permission_classes = [IsAccessable, CanBulkDeleteTopic]
	auto_add_created_by = True
	invalidate_data_after_update = False
	invalidate_serializer_after_update = False

	def get_queryset(self, **kwargs):
		qs = super().get_queryset(**kwargs)
		if self.request.method in ('GET'):
			return (
				qs.with_defaults()
					.with_topic_members(
						includes=['member'], 
						force_included_members=[self.request.user],
						force_all_members=self.action == 'retrieve'
					)
			)
				
		if self.request.method in ('PUT', 'PATCH', 'DELETE'):
			return qs.with_owner()
		
		return qs


class TopicVocabularyImportView(TopicScopedViewMixin, BaseGenericAPIView):
	queryset = Topic.objects.all()
	lookup_url_kwarg = 'topic_pk'
	permission_classes = [IsAccessable]
	http_method_names = ['post', 'options']
	request_import_serializer_class = RequestImportVocabulariesSerializer
	create_import_serializer_class = CreateImportVocabulariesSerializer

	def get_queryset(self):
		return (
			self.queryset
				.with_owner()
				.with_owner_profile()
		)

	def post(self, request, *args, **kwargs):
		topic = self.get_topic_object()
		rq_serializer = self.request_import_serializer_class(data=request.data)
		if not rq_serializer.is_valid():
			return Response(rq_serializer.errors, status=400)

		import_type = rq_serializer.validated_data.pop('import_type')
		import_func = f'import_{import_type}'
		data_import = getattr(self, import_func)(
			request, topic, rq_serializer.validated_data
		)

		serializer = self.create_import_serializer_class(
			data=data_import, many=True, context={'request': request, 'topic': topic}
		)
		if serializer.is_valid():
			serializer.save()
			vocab_ids = [vocab.id for vocab in serializer.instance]
			generate_vocab_audio_async(vocab_ids, user_id=request.user.pk)
			return Response(serializer.data, status=status.HTTP_201_CREATED)
		return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

	def import_text(self, request, topic, validated_data):
		return vocabulary_import_service.parse_import_text(
			request.user,
			topic,
			**validated_data,
		)


class VocabularyViewSet(TopicScopedViewMixin, BaseModelViewSet, BulkDestroyModelMixin):
	queryset = Vocabulary.objects.all()
	serializer_class = RetrieveVocabularySerializer
	create_serializer_class = CreateVocabularySerializer
	update_serializer_class = UpdateVocabularySerializer
	filterset_class = VocabularyFilter
	pagination_class = CustomPageNumberPagination
	permission_classes = [IsAccessable, CanBulkDeleteVocab]
	auto_add_created_by = True
	invalidate_data_after_update = False

	create_import_serializer_class = CreateImportVocabulariesSerializer
	request_import_serializer_class = RequestImportVocabulariesSerializer

	def get_queryset(self, **kwargs):
		qs = super().get_queryset().with_defaults(
			language=self.request.GET.get('lang', None),
			includes=self.request.GET.get('with', '').split(',')
		)
		qs = qs.filter(topic_id=self.get_topic_pk())
		return qs

	def list(self, request, *args, **kwargs):
		self.get_topic_object()
		return super().list(request, *args, **kwargs)

	def create(self, request, *args, **kwargs):
		kwargs['serializer_context'] = {'topic': self.get_topic_object()}
		return super().create(request, *args, **kwargs)
	
	# @action(detail=False, methods=['post'], url_path='generate-audio')
	# def generate_audio(self, request, *args, **kwargs):
	# 	topic_id = request.GET.get('topic_id')
	# 	if topic_id:
	# 		generate_vocab_audio_async(
	# 			Vocabulary.objects.get_ids_has_no_audio(topic_id), 
	# 			user_id=request.user.pk
	# 		)
			
	# 	return Response(status=status.HTTP_204_NO_CONTENT)
		
	# Below code for using simple filtering without defining filterset
	# Note that using filterset_fields and filterset_class together is not supported.
	# filter_backends = [DjangoFilterBackend]
	# filterset_fields = ['topic__id']

	# Below code for using search field that is pass to query url
	# This can combine with OtherFilter
	# filter_backends = [filters.SearchFilter]
	# search_fields = ['word', 'translations__translation']