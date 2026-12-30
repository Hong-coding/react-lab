package lab.cafe.config;

import java.io.IOException;
import java.time.Duration;
import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/** 파일을 내보내는 규칙입니다. 빌드한 화면이 있으면 API와 함께 한 서버, 한 주소로 배포할 수 있습니다. */
@Configuration
class WebConfig implements WebMvcConfigurer {

    private final LabProperties properties;

    WebConfig(LabProperties properties) {
        this.properties = properties;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String dist = properties.webDir().toUri().toString();
        registry.addResourceHandler("/api/uploads/**")
                .addResourceLocations(slash(properties.uploadDir().toUri().toString()))
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(30)).immutable());
        // 파일 이름에 내용 해시가 붙으므로 오래 캐시해도 안전합니다.
        registry.addResourceHandler("/assets/**")
                .addResourceLocations(slash(dist) + "assets/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());
        registry.addResourceHandler("/**")
                .addResourceLocations(slash(dist))
                .setCacheControl(CacheControl.noCache())
                .resourceChain(false)
                .addResolver(new SinglePageResolver());
    }

    /** 맨 앞 주소("/")는 파일 이름이 비어 있어 위 규칙이 처리하지 못합니다. 첫 화면 파일로 넘깁니다. */
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/index.html");
    }

    private static String slash(String url) {
        return url.endsWith("/") ? url : url + "/";
    }

    /** /orders/3에서 새로고침하면 서버에는 그런 파일이 없습니다. index.html을 주면 React Router가 이어받습니다. */
    private static class SinglePageResolver extends PathResourceResolver {

        @Override
        protected @Nullable Resource getResource(String path, Resource location) throws IOException {
            Resource file = super.getResource(path, location);
            if (file != null) {
                return file;
            }
            Resource index = location.createRelative("index.html");
            return path.startsWith("api/") || !index.exists() ? null : new FileSystemResource(index.getFile());
        }
    }
}
