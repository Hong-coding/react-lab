package lab.cafe.config;

import com.fasterxml.jackson.databind.JavaType;
import io.swagger.v3.core.converter.AnnotatedType;
import io.swagger.v3.core.converter.ModelConverter;
import io.swagger.v3.core.converter.ModelConverterContext;
import io.swagger.v3.core.util.Json;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Schema;
import java.lang.reflect.RecordComponent;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import lab.cafe.common.CanOmit;
import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/** 컨트롤러와 record를 읽어 API 명세를 만듭니다. 화면의 TypeScript 타입은 이 명세에서 나옵니다. */
@Configuration
@Profile("dev")
class OpenApiConfig {

    @Bean
    OpenAPI openApi() {
        return new OpenAPI().info(new Info().title("한빛 카페 API").version("1.0.0"));
    }

    /**
     * Java 타입만 보면 "비어 있을 수 있는지"를 알 수 없어, 기본 명세는 모든 값이 없을 수도 있다고 적습니다.
     * record의 값은 항상 보내고 @Nullable을 붙인 것만 null일 수 있다는 우리 약속을 명세에 옮깁니다.
     */
    @Bean
    ModelConverter nullability() {
        return new RecordConverter();
    }

    private static class RecordConverter implements ModelConverter {

        @Override
        public @Nullable Schema<?> resolve(AnnotatedType type, ModelConverterContext context,
                Iterator<ModelConverter> chain) {
            if (!chain.hasNext()) {
                return null;
            }
            Schema<?> schema = chain.next().resolve(type, context, chain);
            JavaType javaType = Json.mapper().constructType(type.getType());
            if (schema != null && javaType != null && javaType.getRawClass().isRecord()) {
                Schema<?> model = schema.get$ref() == null ? schema
                        : context.getDefinedModels().get(schema.get$ref().substring(schema.get$ref().lastIndexOf('/') + 1));
                if (model != null && model.getProperties() != null) {
                    apply(javaType.getRawClass(), model);
                }
            }
            return schema;
        }

        private void apply(Class<?> recordType, Schema<?> model) {
            for (RecordComponent component : recordType.getRecordComponents()) {
                String name = component.getName();
                Schema<?> property = model.getProperties().get(name);
                if (property == null) {
                    continue;
                }
                boolean optional = component.isAnnotationPresent(CanOmit.class);
                if (!optional && (model.getRequired() == null || !model.getRequired().contains(name))) {
                    model.addRequiredItem(name);
                }
                if (component.getAnnotatedType().isAnnotationPresent(Nullable.class)) {
                    model.getProperties().put(name, orNull(property));
                }
            }
        }

        private Schema<?> orNull(Schema<?> property) {
            if (property.get$ref() != null) {
                Schema<?> nothing = new Schema<>();
                nothing.setTypes(Set.of("null"));
                return new Schema<>().anyOf(List.of(property, nothing));
            }
            if (property.getTypes() != null) {
                Set<String> types = new LinkedHashSet<>(property.getTypes());
                types.add("null");
                property.setTypes(types);
            }
            return property;
        }
    }
}
