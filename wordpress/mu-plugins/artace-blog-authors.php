<?php
/**
 * Plugin Name: Artace Blog Authors (REST)
 * Description: Adds a read-only `artace_author` field to posts in the REST API
 * (/wp-json/wp/v2/posts), so the headless storefront can show each post's own
 * author (name, bio, photo) and build per-author pages at /blogs/author/<slug>.
 *
 * Why a post field rather than /wp/v2/users: Wordfence blocks the users
 * endpoint (it answers "Invalid user ID") to stop username enumeration, and
 * that block should stay. This field only describes the author of a published
 * post, which the post already shows publicly, and never exposes the login
 * or user_nicename: the slug is built from the display name instead.
 *
 * Install: copy into wp-content/mu-plugins/ on api.artacestudio.com.
 * Every lookup is defensive: any failure returns null rather than an error.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Turns an attachment ID, URL string, or ACF/array image value into a URL.
 *
 * @param mixed $value
 * @return string|null
 */
function artace_blog_author_image_to_url($value) {
    if (is_array($value)) {
        foreach (array('full', 'url', '256', '192', '96') as $key) {
            if (!empty($value[$key]) && is_string($value[$key])) {
                return esc_url_raw($value[$key]);
            }
        }
        if (!empty($value['media_id'])) {
            $value = $value['media_id'];
        } elseif (!empty($value['ID'])) {
            $value = $value['ID'];
        } elseif (!empty($value['id'])) {
            $value = $value['id'];
        } else {
            return null;
        }
    }

    if (is_numeric($value) && (int) $value > 0) {
        $url = wp_get_attachment_image_url((int) $value, 'medium');
        return $url ? $url : null;
    }

    if (is_string($value)) {
        $value = trim($value);
        if ($value !== '' && preg_match('#^https?://#i', $value)) {
            return esc_url_raw($value);
        }
    }

    return null;
}

/**
 * The author's photo: an uploaded profile picture if one is set, otherwise
 * whatever get_avatar_url() resolves (avatar plugins hook into it, and it
 * falls back to Gravatar).
 *
 * @param WP_User $user
 * @return string|null
 */
function artace_blog_author_avatar($user) {
    global $wpdb;

    $meta_keys = array(
        'simple_local_avatar',            // Simple Local Avatars
        $wpdb->get_blog_prefix() . 'user_avatar', // One User Avatar / WP User Avatar
        'wp_user_avatar',
        'basic_user_avatar',              // Basic User Avatars
        'author_photo',
        'profile_photo',
        'profile_picture',
        'avatar',
    );

    foreach ($meta_keys as $key) {
        $url = artace_blog_author_image_to_url(get_user_meta($user->ID, $key, true));
        if ($url) {
            return $url;
        }
    }

    // ACF image fields on the user profile whose name looks like a photo.
    if (function_exists('get_fields')) {
        $fields = get_fields('user_' . $user->ID);
        if (is_array($fields)) {
            foreach ($fields as $name => $value) {
                if (preg_match('/photo|image|avatar|picture|portrait/i', (string) $name)) {
                    $url = artace_blog_author_image_to_url($value);
                    if ($url) {
                        return $url;
                    }
                }
            }
        }
    }

    $url = get_avatar_url($user->ID, array('size' => 256));
    return $url ? $url : null;
}

/**
 * Public profile links: the profile's Website field plus the social profiles
 * Rank Math adds to user profiles.
 *
 * @param WP_User $user
 * @return string[]
 */
function artace_blog_author_links($user) {
    $links = array();

    if (!empty($user->user_url)) {
        $links[] = $user->user_url;
    }

    $twitter = trim((string) get_user_meta($user->ID, 'twitter', true));
    if ($twitter !== '') {
        $links[] = preg_match('#^https?://#i', $twitter)
            ? $twitter
            : 'https://x.com/' . ltrim($twitter, '@');
    }

    foreach (array('facebook', 'linkedin', 'instagram') as $key) {
        $value = trim((string) get_user_meta($user->ID, $key, true));
        if ($value !== '' && preg_match('#^https?://#i', $value)) {
            $links[] = $value;
        }
    }

    $additional = (string) get_user_meta($user->ID, 'additional_profile_urls', true);
    foreach (preg_split('/\s+/', $additional) as $value) {
        if ($value !== '' && preg_match('#^https?://#i', $value)) {
            $links[] = $value;
        }
    }

    return array_values(array_unique(array_map('esc_url_raw', $links)));
}

/**
 * @param int $user_id
 * @return array|null
 */
function artace_blog_author_profile($user_id) {
    static $cache = array();

    $user_id = (int) $user_id;
    if ($user_id <= 0) {
        return null;
    }
    if (array_key_exists($user_id, $cache)) {
        return $cache[$user_id];
    }

    $profile = null;

    try {
        $user = get_userdata($user_id);
        if ($user) {
            $name = trim((string) $user->display_name);
            if ($name === '') {
                $name = trim($user->first_name . ' ' . $user->last_name);
            }

            if ($name !== '') {
                $slug = sanitize_title($name);
                $profile = array(
                    'id' => $user_id,
                    'name' => $name,
                    'slug' => $slug !== '' ? $slug : 'author-' . $user_id,
                    'description' => trim((string) get_user_meta($user_id, 'description', true)),
                    'avatar' => artace_blog_author_avatar($user),
                    'links' => artace_blog_author_links($user),
                );
            }
        }
    } catch (Throwable $e) {
        $profile = null;
    }

    $cache[$user_id] = $profile;
    return $profile;
}

add_action('rest_api_init', function () {
    register_rest_field('post', 'artace_author', array(
        'get_callback' => function ($data) {
            // $data is the response, which ?_fields= may have trimmed of
            // id/author, so read the post itself (the controller has set it
            // up as the current post while preparing the response).
            $post = get_post(!empty($data['id']) ? (int) $data['id'] : null);
            if (!$post || $post->post_status !== 'publish') {
                return null;
            }
            return artace_blog_author_profile($post->post_author);
        },
        'schema' => array(
            'description' => 'Public profile of the post author.',
            'type' => array('object', 'null'),
            'context' => array('view', 'embed'),
            'readonly' => true,
        ),
    ));
});
